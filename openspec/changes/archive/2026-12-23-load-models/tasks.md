# Tasks

## 1. Reading models

- [x] 1.1 Add the model types and the parser from Minerva's response, with `modelId` on every node,
      edge and activity. Verify: parsing the 39 vision models gives 150 activities
- [x] 1.2 Add the per-model query with the three error reasons. Verify: a real model, an unknown ID and
      an unreachable server each give the expected result

## 2. Choosing models

- [x] 2.1 Read and write the open model IDs in the page address. Verify: `npm run type-check` and the
      browser check in 3.1
- [x] 2.2 Add the side panel with the "Model IDs" box and the list, and show it on the page. Verify:
      `npm run lint` and the browser check in 3.1
- [x] 2.3 Build the login and logout links from the current address. Verify: the existing Toolbar tests
      pass

## 3. Check in the browser

- [x] 3.1 Open two models and one unknown ID in one paste. Expect two titles with states, and "There is
      no model with this ID." on the third. Remove one: the others are not requested again. Copy the
      address to a new tab: the same models open
- [x] 3.2 Open the 39 vision models from a link. Expect 38 titles: `6b01078700000087`
      is no longer on the public server and says so
