from unittest import TestCase
import numpy as np
from analysis import build, eligible, contrast, bootstrap


class Analysis(TestCase):
    def test_real(self):
        result = build()
        self.assertEqual(result, build())
        base, m, w = result["arms"]
        self.assertEqual(round(m["lift"]["buyers"][0] * 10000), 68)
        for arm in (m, w):
            self.assertAlmostEqual(
                arm["lift"]["spend"][0],
                arm["sales"] / arm["n"] - base["sales"] / base["n"],
            )
        self.assertAlmostEqual(
            result["direct"]["spend"][0], m["lift"]["spend"][0] - w["lift"]["spend"][0]
        )

    def test_fixture(self):
        groups = [(np.array(x), np.array([1, 10])) for x in ([0, 2], [10, 0], [0, 0])]
        self.assertFalse(eligible(groups, 11))
        effect = contrast(groups, (1, 3), (0, 12))
        self.assertEqual(effect["spend"], 5)
        self.assertEqual(effect["share"], 0.5)
        self.assertEqual(effect["matches"], [1, 1, 0])
        self.assertAlmostEqual(
            bootstrap(np.array([0, 10]), np.random.default_rng(6)).mean(), 5, delta=0.1
        )
