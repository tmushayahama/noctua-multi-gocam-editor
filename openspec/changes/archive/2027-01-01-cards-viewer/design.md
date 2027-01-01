## Decisions

- **The box keeps its size at every zoom.** All terms are in small letters in a box not much larger than in "Boxes". If it
  grew, the boxes around it and the lines would have to move with every zoom.
- **Three levels:** below 40% the name, up to 110% the function and models too, and above that every term in place of the
  function. A unit that is looked up is shown at 130%, where its terms are easy to read.
- **Lines as in "Cell drawing",** with JointJS's own curves. They meet the side of a box straight, because on low boxes the
  others ran along the side. They pass behind boxes about as often as in "Cell drawing": 26 of 45 lines with five models,
  against 2 in "Boxes", which stays for who wants lines that go around.
- **Hidden text is not laid out, and the width of lines changes in steps.** With 41 models a step of zooming took about
  190 ms and now takes about 20 ms.
