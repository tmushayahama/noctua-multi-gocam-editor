# Tasks

## 1. Rule

- [x] 1.1 Join on enabler and the chosen fields, pairing units with the same function and process first.
      Verify: the 41 vision models give 66 boxes for process, 64 for function and 67 for both, in any
      order of the models
- [x] 1.2 Keep units with a "NOT" function apart from those without. Verify: negating one of two joined
      units gives two boxes and "Function differs" with each rule
- [x] 1.3 List every function of a shared box, and the new reasons in the checks
- [x] 1.4 Add the choice to "Join options" and the page address
- [x] 1.5 Use the chosen rule for the notice in the edit dialog

## 2. Check in the browser

- [x] 2.1 Choose each rule with the 41 vision models open. Expect the counts above, `match=function` in
      the address, and no `match` for the default
- [x] 2.2 Open "Mixed functions" in the checks and click GRK1. Expect both functions and "Models differ"
- [x] 2.3 Log in and edit the GRK1 unit with "rhodopsin kinase activity". Remove its process. Expect "This
      unit will no longer be shared with 3 models:", and no notice when joining on function
