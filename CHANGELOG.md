# Changelog

## [0.1.49] - 2026-12-27

### Added
- A new Signal Flow page for drawing signal paths: move boxes around, connect them with labelled lines, and add notes to explain what's happening.

- Sheets and devices can be renamed, removed, restored and added.
- Click a column heading to sort sheets, device lists and the Waves patch.
- A new patch can start as a blank 32x32 I/O page, as well as from a spreadsheet or a copy.
- A Remove all button on the Special Event page.
- A Settings page for your username, email, password, default campus, venue and patch, light or dark theme, and signing out.
- Admins can set each person as an Admin, a campus user or view only from Settings.
- Campus users can add new patches for their own campus.

### Changed

- Each campus has its own page with its venues and patches, where you can add new ones.
- History shows the latest changes first, with a View more button, and names the patch you are looking at.
- You can view every campus but only edit your own, unless you are an Admin.
- Your default campus and venue now follow your account to other devices.
- The Account menu in the sidebar moved to the Settings page.
- The Special Music tab is now called Special Event.
- Settings sits at the bottom of the sidebar.
- The sidebar can be hidden and brought back.
- The bottom of the sidebar now shows who is signed in, with a Sign out button.

### Removed

- The Show Files page.
- The To Do page.

## [0.1.36] - 2026-12-26

### Added

- Admins can add a new patch from the start page, by copying an existing one or importing a spreadsheet, and can remove old ones.
- Export spreadsheet on the Home page downloads the open patch, including each engineer's Waves patch.
- You can sign in with a username as well as your email. Set it under Account.
- A History page lists changes to the patch, with who made each one and when.
- A Show Files page stores console show file backups that engineers can download.
- Waves patches have a plugin picker, with common Waves plugins and ones you have already used.
- You can make a campus or venue your default on each device.

### Changed

- The To Do list shows which items are finished.

## [0.1.34] - 2026-12-24

### Added

- The To Do list has six new items: username sign-in, a change history, SSL file import and export, a Waves plugin picker, show file backups and a default campus and venue.
- Waves under Sheets now has a Standard Patch and a separate patch for each engineer, started blank or copied from any other. For each source you pick its console, send and return slots (mono or stereo, open slots only), plugins and notes.
- Front Of House, Broadcast and Monitors each have a Local IO page showing inputs and outputs together.
- Devices has a Monitor IO cage list and a page for each MGO half. These and Sheets → Waves show which of the 32 channels each patch uses, filled in from the patch. You can also type a source name straight into a channel to patch it.
- The logo now shows in the app and on the sign-in screen.
- Items on Check These can be marked as allowed, with an optional reason, and restored later.
- Patchbook has its own icon in the browser tab and when you add it to a phone or computer home screen.
- A view-only code on the sign-in screen lets people look at the patch without their own account or any way to change it.
- You can pick a single IO cage on the Devices tab and see what is on each socket.
- A Columns dropdown on the Sheets tab lets you turn columns on and off for each sheet.
- You can now type straight into cells on the Sheets tab, and changes are shared with other engineers.

### Changed

- Devices is now a tree, that starts closed and opens one console at a time, and Waves moved under it.
- Pages are now in a sidebar, with a bottom bar on phones, so the patch gets more of the screen.
- The page you are on lists its sheets, devices, stage boxes or acts in the sidebar so you can jump straight to one.
- Buttons, tabs and highlights are now teal.
- The Consoles tab is now called Devices.
- Signing out now signs out only the device you are using.

## [0.1.21] - 2026-12-23

### Added

- A hosted version with sign-in, where Special Music and Stage Box Label edits sync between engineers.
- The Chapel, Bridge and The Well venues under West Des Moines.
- The Ankeny, Waukee, Hope+Elim, Grimes, Iowa City and Ames campuses on the starting page.
- A starting page to choose campus, venue and event, with an All events button to get back to it.
- A home page with search, shortcuts to each section and upcoming special music rehearsals.
- Back up and Restore buttons for your edits.
- A standalone copy that runs outside Claude, including offline.
- A rehearsal time for each special music act, filled in for six of them.
- Two piano and choir patch questions under Check These.
- A Special Music tab with every act's sheet, editable and filterable by day.
- A to-do item for a Special Music tab.
- A Stage Box Labels tab that fills in from the patch, with extra stage boxes, manual edits and PDF export.
- A To do tab listing the next pieces of work.
- Drag column headings in the sheet views to reorder them, with a button to reset. Your order is remembered.
- Search a signal or port and see where it goes across consoles.
- Browse each console's ports and the Waves chains.
- See flagged conflicts and gaps in the patch.
- View every tab of the original spreadsheet and find rows within a tab.

### Changed

- The app is now called Patchbook.
- Patchbook now opens on the campus, venue and event picker instead of the sheets.
- Rehearsal times are marked a.m. or p.m.
- Special Music acts start collapsed, showing service and rehearsal times at a glance.
- New acts start with inputs 1 to 12 and piano on 8 and 9.
- Tabs are in a new order, with To Do set apart, and Mon is spelled out as Monitor.
- Front Of House and Broadcast are spelled out in tab and console names.
- The app now opens on Sheets.
- FoH and broadcast inputs now have their own tabs, each with the right column headings.
- Name is the first column and stays in view while you scroll sideways.
- Cleaner layout with a compact header, shorter tab names, collapsible notes and a wider table.
- Sheet views show all rows, with options to hide unused ports or show only the unused ones.
- Sheet titles and cage notes now sit above each table instead of inside it, and empty columns are gone.

### Removed

- The Back up and Restore buttons, which did not work in every view.
- Row numbers in the sheet views.

### Fixed

- Back up now shows your edits as text to copy when a file cannot be saved, and Restore accepts pasted text.

---

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).