# Mosyle List to CSV

A Chrome extension that parses the user list shown in Mosyle (e.g. "which
users have app X") into CSV and copies it straight to your clipboard.

## What it does

Mosyle renders each app's user list as:

```html
<div class="ms-list scrollable ..." identifier="<app-specific-id>">
  <div class="ms-item users-ms-item" ...>
    ... <input type="checkbox" ...> NAME <span>GRADE (SCHOOL)</span>
  </div>
  ...
</div>
```

The `identifier` attribute is different for every app, so the extension
locates the list by its stable classes (`ms-list.scrollable`) instead, and
picks whichever matching container actually holds `.ms-item.users-ms-item`
rows.

Clicking the extension's toolbar icon parses the currently visible list and
copies rows like:

```
ADILYNN DANFORTH,08,RJH
ASHER MILLER,01,GES
```

to the clipboard (no header row). The toolbar badge briefly shows the
number of rows copied, or `!` if something went wrong (e.g. no matching
list on the page).

## Installing (unpacked)

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this folder.
4. Navigate to the Mosyle page showing an app's user list, then click the
   extension icon in the toolbar.
5. Paste (Ctrl/Cmd+V) into a spreadsheet or CSV file.

## Files

- `manifest.json` — MV3 manifest, no host permissions required (uses
  `activeTab` + `scripting`, triggered only by an explicit icon click).
- `background.js` — service worker that injects the parser into the active
  tab and writes the resulting CSV to the clipboard.
