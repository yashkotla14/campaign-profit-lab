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
