# Tasks

## 1. Join

- [x] 1.1 Add the function that turns models into boxes and arrows. Verify: 16 rod and cone models give
      29 boxes, 16 shared; 39 vision models give 53 boxes, 40 shared
- [x] 1.2 List a box's terms from all its models. Verify: the CNG channel box lists both the rod and
      the cone components

## 2. Draw

- [x] 2.1 Add the unit box, molecule and arrow shapes. Verify: `npm run type-check`
- [x] 2.2 Add the canvas with arranging, fitting, scrolling, zooming and dragging, and show it beside
      the models panel. Verify: `npm run lint` and the browser checks below

## 3. Check in the browser

- [x] 3.1 Open the 16 rod and cone models. Expect "Loading models...", then one graph with boxes marked
      "8 models" and fewer
- [x] 3.2 Scroll, Ctrl+scroll and drag the background, then drag a box. Expect its arrows to follow and
      no request to be sent
- [x] 3.3 Remove a model. Expect the counts on its shared boxes to drop by one
- [x] 3.4 Open the 39 vision models. Expect the graph to be drawn and usable
