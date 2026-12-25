# Elasticity, TR, MR

**[Click Here to Launch the Interactive Activity](https://financeprofessormckee.github.io/Elasticity-TR-MR-Activity/)**

> **Status:** revised development version (November 2026), under review with David Friedman.
> Audited against WCAG 2.2 AA in December 2026 ([ACCESSIBILITY.md](ACCESSIBILITY.md)).
> It meets every Level A and AA criterion tested; screen readers were not tested.
> Review notes for this revision are in [REVIEW.md](REVIEW.md).

Connect the shape of demand to elasticity, total revenue, and marginal revenue. Students draw a demand curve with a straight-line or smoothed-curve tool, reshape it by dragging handles (or with the keyboard), and watch elasticity, total revenue, and marginal revenue respond live. This revision adds aligned linked graphs, an exact constant-revenue reference, reversible editing and comparison, a finite-change prediction prompt, CSV export, and shareable views.

## Educator Guide: Classroom Integration

This activity is a browser adaptation of Proposal 6 in David Friedman's
[Living Paper](http://daviddfriedman.com/Living_Paper/living_paper.htm) catalog of teaching programs
([original program descriptions](http://daviddfriedman.com/Living_Paper/Program_Descriptions/program_descriptions.htm)).

### The Economic Model

* **Definitions:** elasticity e = −(dQ/dP)·(P/Q); TR = P·Q; MR = dTR/dQ.
* **Central relationship:** where total revenue peaks, elasticity is one and marginal revenue is zero.
* **Calc tool:** elasticity at any point shown as the ratio of the two tangent segments (Friedman's textbook geometry), with the view rescaling so the tangent fits.
* **Why revenue changes:** checking a prediction splits the change into a price effect and a quantity effect, shaded on the demand graph. It works out elasticity as percentage change in quantity ÷ percentage change in price (midpoint method), and shows that ratio settling on the point elasticity as the move shrinks. Tick *Always show why* to keep it on while moving along or reshaping the curve.

The full model, its adaptations from Friedman's description, and acceptance cases are in
[SPECIFICATION.md](SPECIFICATION.md). The recorded source brief is in [DESIGN.md](DESIGN.md).

### Running it locally

Open `index.html` in a browser. There's no build step, installation, or server, and
everything is local. Model tests run with Node: `node tests/model-tests.cjs`.

### License and Citation

The source code for this web application is licensed under the [MIT License](LICENSE). You
are free to use, modify, and distribute the software, consistent with the Living Paper's
request that code based on Friedman's proposals remain open source.

The economic concepts are David Friedman's. The West Texas A&M University name, seal, and
branding assets are not covered by the license and do not imply institutional endorsement
of derivative works. If you use or adapt this activity, please cite this repository.

---
*Economic concepts: [David Friedman](http://daviddfriedman.com/Living_Paper/living_paper.htm). Development: [Eric McKee](https://github.com/financeprofessormckee),
Paul and Virginia Engler College of Business, West Texas A&M University.*
