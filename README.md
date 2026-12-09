# Resilience Within Reach NC

A static, browser-based planner for comparing proposed networks of resilience hubs in Asheville, Greenville, Lumberton, and Rocky Mount, North Carolina.

The site calculates network-level walking and scheduled-transit coverage from prepared census-block routing tables. Cities choose their score factors, access rules, mode-specific weights, and number of hubs. A browser-based branch-and-bound solver maximizes the normalized weighted coverage score, with a 15-second time limit for difficult scenarios.

A plant-based meals section turns the selected network into a meal plan: people fed per day at each hub, total meals, drinking water, a network shopping list, and the climate and cost difference of serving plant-based meals by default.

## Publish with GitHub Pages

The site has no build step. Publish the `main` branch from the repository root in **Settings → Pages**.

## Refresh the data

The source CSVs live one directory above this repository in the Box project folder. After those files change, run:

```bash
python3 -m pip install -r requirements.txt
python3 build_data.py
```

This creates compact routing JSON and simplified census-block geometry in `data/` for the browser application.

## Method notes

- A block is covered when at least one selected hub satisfies the chosen access rule.
- Each selected factor and travel mode becomes a separate 0–1 coverage component. The final score is their normalized weighted average.
- The optimizer runs in a Web Worker so the interface remains responsive. It reports an exact optimum when proof finishes within 15 seconds; otherwise it returns and labels the best network found before the cutoff.
- Transit requires both the maximum scheduled transit time and maximum total access-plus-egress walking distance.
- ACS tract estimates are allocated to blocks using their shares of 2020 population or housing units.
- Heat risk is the population in the hottest quartile of blocks with valid summer p90 surface-temperature samples in each city.
- Flood risk is the population in blocks whose Census representative point intersects a mapped flood area.
- Results are screening estimates for scenario comparison and should be validated with local partners.

## Plant-based meal planning

- Each reached block is assigned to its fastest selected hub under the chosen access mode.
- People fed per day = residents in reach (for the chosen population group) × the share expected to use hub meals. Residents beyond a site's capacity estimate are planned as grab-and-go kits.
- The one-day menu (about 2,080 kcal and 77 g protein) is vegan, shelf-stable, and safe without refrigeration. Nutrition values are approximate, from USDA FoodData Central.
- Drinking water follows Ready.gov's guidance of one gallon per person per day.
- Emissions multiply ingredient weights by global average farm-to-retail factors from Poore & Nemecek (2018), via Our World in Data. The comparison is the same menu with eggs, cow's milk, chicken, cheese, and ham in place of the plant proteins. Car-mile equivalents use EPA's ~400 g CO₂ per mile.
- Protein costs use BLS U.S. city average retail prices (October 2026).
- Evidence on plant-based defaults: Better Food Foundation and Food for Climate League (2023); NYC Health + Hospitals (2024).
