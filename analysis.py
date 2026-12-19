import csv, hashlib, json, math
from pathlib import Path
from decimal import Decimal
import duckdb
import numpy as np

RAW = Path(".local/raw.csv")
SHA = "0e5893329d8b93cefecc571777672028290ab69865718020c78c7284f291aece"
LABELS = ["No E-Mail", "Mens E-Mail", "Womens E-Mail"]
DEFAULT = dict(margin=40, cost=0.05)
MIN = 500
N = 10000


def audit():
    if hashlib.sha256(RAW.read_bytes()).hexdigest() != SHA:
        raise ValueError("Source checksum changed")
    db = duckdb.connect()
    db.execute(
        "create table trial as select * from read_csv_auto('.local/raw.csv', parallel=false)"
    )
    cols = [r[0] for r in db.execute("describe trial").fetchall()]
    assert (
        cols
        == "recency history_segment history mens womens zip_code newbie channel segment visit conversion spend".split()
    )
    missing = " or ".join(c + " is null" for c in cols)
    assert db.execute(f"""select count(*),countif({missing}),
        countif(visit not in (0,1) or conversion not in (0,1) or spend<0
        or not isfinite(spend) or conversion>visit or (conversion=1)<>(spend>0)
        or recency not between 1 and 12) from trial""").fetchone() == (64000, 0, 0)
    totals = db.execute("""select segment,count(*) n,sum(visit) visitors,sum(conversion) buyers,
        sum(spend::decimal(12,2)) sales, median(spend) med,avg(visit) visitRate,
        avg(conversion) purchaseRate,avg(spend::decimal(12,2)) mean
        from trial group by segment""")
    names = [c[0] for c in totals.description]
    arms = {r[0]: dict(zip(names, r)) for r in totals.fetchall()}
    assert set(arms) == set(LABELS)
    # Independent reconciliation without DuckDB or floating point dollars
    with RAW.open() as f:
        rows = list(csv.DictReader(f))
    for name, a in arms.items():
        subset = [r for r in rows if r["segment"] == name]
        assert [a[k] for k in ("n", "visitors", "buyers", "sales")] == [
            len(subset),
            sum(int(r["visit"]) for r in subset),
            sum(int(r["conversion"]) for r in subset),
            sum(Decimal(r["spend"]) for r in subset),
        ]
        a["sales"] = float(a["sales"])
    data = [
        db.execute(
            "select spend, recency from trial where segment=? order by rowid", [s]
        ).fetchnumpy()
        for s in LABELS
    ]
    return [arms[s] for s in LABELS], data


def bootstrap(x, rng):
    # Multinomial resampling of unique values is equivalent to resampling rows
    values, counts = np.unique(x, return_counts=True)
    return rng.multinomial(len(x), counts / len(x), N) @ values / len(x)


def wilson(a):
    p, n, z = a["purchaseRate"], a["n"], 1.95996398454
    center = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return center - half, center + half


def difference(a, b, samples):
    p, q = a["purchaseRate"], b["purchaseRate"]
    l, u = wilson(a)
    v, w = wilson(b)
    lo, hi = np.quantile(samples, [0.025, 0.975])
    return dict(
        spend=[a["mean"] - b["mean"], lo, hi],
        buyers=[
            p - q,
            p - q - math.hypot(p - l, w - q),
            p - q + math.hypot(u - p, q - v),
        ],
    )


def eligible(groups, cut):
    return all(min(sum(g[1] <= cut), sum(g[1] > cut)) >= MIN for g in groups)


def contrast(groups, left, right):
    # Each arm contributes its sample mean (inverse empirical assignment probability).
    value = np.zeros(2)
    cov = np.zeros((2, 2))
    matches = []
    for i, (sales, months) in enumerate(groups):

        def action(policy):
            arm, cut = policy
            return np.where(months <= cut, arm, 0)

        a, b = action(left), action(right)
        weight = (a == i).astype(float) - (b == i)
        # Cost applies to every planned contact, including unmatched assignments.
        share = (
            ((a != 0).astype(float) - (b != 0))
            * len(months)
            / sum(len(g[0]) for g in groups)
        )
        scores = np.column_stack([weight * sales, share])
        value += scores.mean(axis=0)
        cov += np.cov(scores.T) / len(months)
        matches.append(int(sum(a == i)))
    return dict(spend=value[0], share=value[1], cov=cov.tolist(), matches=matches)


def targeting(data):
    rng = np.random.default_rng(42)
    train, test = [], []
    for d in data:
        for split, idx in zip(
            (train, test), np.array_split(rng.permutation(len(d["spend"])), 2)
        ):
            split.append((d["spend"][idx], d["recency"][idx]))
    none = (0, 12)

    def score(policy):
        r = contrast(train, policy, none)
        return r["spend"] * DEFAULT["margin"] / 100 - r["share"] * DEFAULT["cost"]

    blanket = max([(1, 12), (2, 12)], key=score)
    choices = [(i, c) for c in (3, 6, 9) if eligible(train, c) for i in (1, 2)]
    if not choices:
        raise ValueError("Insufficient selection data")
    rule = max(choices, key=score)
    if not eligible(test, rule[1]):
        raise ValueError("Insufficient evaluation data")
    return dict(
        rule=rule,
        blanket=blanket[0],
        minimum=MIN,
        counts=[[len(g[0]), int(sum(g[1] <= rule[1]))] for g in test],
        targeted=contrast(test, rule, none),
        all=contrast(test, blanket, none),
        paired=contrast(test, rule, blanket),
    )


def build():
    arms, data = audit()
    target = targeting(data)
    rng = np.random.default_rng(2008)
    boot = [bootstrap(d["spend"], rng) for d in data]
    for i in (1, 2):
        arms[i]["lift"] = difference(arms[i], arms[0], boot[i] - boot[0])
    return dict(
        version="2008.03.20-v1",
        source=Path("source.url").read_text().strip(),
        retrieved="2026-12-16",
        sha256=SHA,
        defaults=DEFAULT,
        arms=arms,
        target=target,
        direct=difference(arms[1], arms[2], boot[1] - boot[2]),
    )


if __name__ == "__main__":
    result = build()
    Path("src/trial.v1.json").write_text(
        json.dumps(result, indent=2, allow_nan=False) + "\n"
    )
    with open("public/arms.v1.csv", "w") as f:
        writer = csv.DictWriter(f, [*result["arms"][0]], extrasaction="ignore")
        writer.writeheader()
        writer.writerows(result["arms"])
    print(json.dumps(result))
