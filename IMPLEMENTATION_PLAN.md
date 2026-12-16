# Implementation plan

Source: Figma "Amber UI" (2K2KrJS2mi6z0aponVzVO5), desktop page 1:121 and components 1:31910.

## Done
- [x] Scaffold, tokens from Figma variables (light and dark), base styles, 404, error boundary, Demo panel
- [x] Components: Button, Tab item, Menu, Alert, Ask Amber bar, Recording bar, Section thumbnail, Icon
- [x] Welcome window with recent workspaces (1:1953)
- [x] Start from a blank page: template picker and starter prompt (167:48810, 167:46182)
- [x] Sections: open, add, rename (menu, F2, title popover), delete with confirm (167:52460, 168:29560)
- [x] Paragraph menu: Ask a Question, Edit and Author, Write with Voice (776:67228, 799:73871, 800:76247)
- [x] Spotlight Ask (Cmd K) with answers and Copy Text (315:51110)
- [x] Commands on text: replace with undo, generate next paragraph, tighten (802:84298)
- [x] Selected text chip (from the highlight note on the components page)
- [x] Write with Voice with a fake live transcript (802:85346)
- [x] Notes: pinned and section notes, add, edit, pin, delete (1:2223)
- [x] Sources: add form with validation, list (526:69489)
- [x] Amber tab intro and stats (969:75546)
- [x] Responsive: panels become drawers at 1099px and 759px
- [x] QA: Playwright flow, axe clean in light and dark, 375 / 768 / 1440

## Changed from Figma, on purpose
- Delete alerts say **Delete** instead of OK, so the button names the action.
- `text/secondary` (#888064) is 3.8:1. Small secondary text uses `text/secondary-aa` (#665e46).
- No macOS menu bar, wallpaper or traffic lights: this is the web version.

## Not designed yet (placeholders in the app)
- Amber chat panel (after Continue on the Amber tab)
- Sharing, import files, AI Preferences page
- Rearranging sections and notes (marked low priority in Figma)
- Bold, italic and underline work while editing but are not saved yet
