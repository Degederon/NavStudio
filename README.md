<div align="center">

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/icon.png" alt="NavStudio icon" width="96">

# NavStudio

**Folding sidebar menus and dashboard sub-tabs for Home Assistant, with color and motion.**

[![HACS Integration](https://img.shields.io/badge/HACS-Integration-41BDF5.svg)](#part-1-install-navstudio)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.12%2B-18BCF2.svg?logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![Version](https://img.shields.io/badge/version-1.2.0-6E56CF.svg)](https://github.com/Degederon/NavStudio/blob/main/CHANGELOG.md)
[![Languages](https://img.shields.io/badge/languages-English-2E9E6B.svg)](custom_components/navstudio/translations)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/Degederon/NavStudio/blob/main/LICENSE)

<p>
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=Degederon&repository=NavStudio&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open your Home Assistant instance and open this repository in HACS."></a>
  <a href="https://my.home-assistant.io/redirect/config_flow_start/?domain=navstudio"><img src="https://my.home-assistant.io/badges/config_flow_start.svg" alt="Open your Home Assistant instance and start setting up NavStudio."></a>
</p>

</div>

Created by Degederon as a concept Home Assistant navigation application. Be sure to post your [comments and feedback](https://github.com/Degederon/NavStudio/issues)!

NavStudio tidies up Home Assistant navigation. Group sidebar items into folding menus, give dashboard tabs their own sub-tabs, and add colors, glows, animations and more than 3,100 color icons. Live badges can show the temperature or flash an alert. Set it all up by pointing and clicking, with no YAML.

**▶ [Watch the NavStudio video on YouTube](https://www.youtube.com/watch?v=pF6AqURdAdg)**

<p align="center">
  <img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/01-groups-and-sub-tabs.jpg" alt="Home Assistant with colored sidebar groups, live snow in the Weather group, and a second row of sub-tabs above a dashboard" width="100%">
</p>

## Contents

- [Features](#features)
- [Take a tour](#take-a-tour)
- [Requirements](#requirements)
- [Step-by-step setup](#step-by-step-setup)
- [Walkthrough: your first layout](#walkthrough-your-first-layout)
- [Using NavStudio](#using-navstudio)
- [Color icons](#color-icons)
- [Looks and effects](#looks-and-effects)
- [Live badges and alerts](#live-badges-and-alerts)
- [Layouts for each person](#layouts-for-each-person)
- [How it works](#how-it-works)
- [Troubleshooting](#troubleshooting)
- [Removing NavStudio](#removing-navstudio)
- [Comments and feedback](#comments-and-feedback)
- [Privacy](#privacy)
- [Contributing](#contributing)
- [Icon credits](#icon-credits)
- [License](#license)

## Features

| Feature | Description |
|---|---|
| **Folding sidebar groups** | Put any sidebar item in a group that opens and closes: dashboards, apps, built-in pages and your own links. |
| **Dashboard sub-tabs** | Group the tabs across the top of a dashboard. Sub-tabs show in a second row or a drop-down menu. |
| **Dashboard tabs in the sidebar** | A dashboard can list its tabs right under its name in the sidebar. |
| **Sort it for me** | One click makes a first set of groups, such as Weather, Family and Admin, from what is in your sidebar. |
| **Living and Neon icons** | 252 subjects drawn for NavStudio in two moving styles: washers turn, flames flicker, and light runs along neon tubes. |
| **3,192 color icons** | Smart home devices, moving weather, food, animals, faces, flags and more, all built in. |
| **Use color icons** | One click gives every item a color icon that fits its name. |
| **Six looks** | Clean, Neon, Aurora, Glass, Sunset and Candy, with **Surprise me** for a random mix. |
| **Your own colors and effects** | Colors and gradients for every group, plus shapes, glows, moving borders, hover effects and icon animations. |
| **Live badges** | Show a temperature, a count or an open door next to any item. |
| **Animated weather** | Rain, snow, sun, clouds, fog or stars move inside a group to match the weather outside. |
| **Alerts** | A group flashes while something is on, off, too high or too low. |
| **Live preview** | The sidebar and tabs change as you edit. Nothing is kept until you select **Save**. |
| **A layout for each person** | Everyone can arrange their own. An admin can set a starting layout for the home. |
| **Motion control** | Full, calm or off. It also honors your device's reduced motion setting. |

## Take a tour

**▶ [Watch the video on YouTube](https://www.youtube.com/watch?v=pF6AqURdAdg)**, or look through the pictures below.

All pictures are of NavStudio in Home Assistant with example dashboards.

<table>
<tr>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/10-icon-library.jpg" alt="The icon library in the NavStudio editor" width="100%"><br><sub><b>The icon library.</b> Pick a subject or search. The menu on the left shows color icons in use.</sub></td>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/11-color-icons.jpg" alt="Some of the color icons" width="100%"><br><sub><b>Color icons.</b> A small part of the 2,640 that are built in.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/02-drop-down.jpg" alt="Sub-tabs in a drop-down menu" width="100%"><br><sub><b>Drop-down sub-tabs.</b> The Clean look, with a dashboard's rooms behind one tab.</sub></td>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/03-editor.jpg" alt="The NavStudio editor" width="100%"><br><sub><b>The editor.</b> Drag items, or click them in and out of a group. The menu changes as you go.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/04-looks.jpg" alt="The Looks page of the editor" width="100%"><br><sub><b>Looks.</b> Six ready-made styles, or mix your own. <b>Surprise me</b> picks one for you.</sub></td>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/05-neon.jpg" alt="The Neon look in dark mode" width="100%"><br><sub><b>Neon.</b> Outlined groups, with a light racing around the open page.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/06-alert-and-weather.jpg" alt="A flashing alert and live weather in the sidebar" width="100%"><br><sub><b>Weather and alerts.</b> Rain falls in the Weather group, and Admin flashes red while the stove is on.</sub></td>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/07-sunset.jpg" alt="The Sunset look in dark mode" width="100%"><br><sub><b>Sunset.</b> Folder-shaped tabs in the sidebar and across the top.</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/08-icons-only.jpg" alt="A group opening beside the icons-only sidebar" width="100%"><br><sub><b>Icons only.</b> With the sidebar shrunk to icons, a group opens beside it.</sub></td>
<td width="50%" valign="top"><img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/tour/09-phone.jpg" alt="NavStudio on a phone" width="100%"><br><sub><b>On a phone.</b> Sub-tabs under the tabs, and the same groups in the menu.</sub></td>
</tr>
</table>

## Requirements

- Home Assistant **2026.12** or later.
- A current browser. NavStudio was tested in Chrome, at computer and phone sizes.
- Don't use it together with another add-on that changes the sidebar, such as Easy Sidebar Pro.

## Step-by-step setup

Follow these parts in order. Each one only needs doing once.

### Part 1: Install NavStudio

**From the Marketplace (recommended)**

The Marketplace is HACS, which has been part of Home Assistant since 2026.11.

1. Go to **Settings → Marketplace**.
2. The first time, read the warning, tick **I understand the risks and agree**, and select **Continue**.
3. Open **Browse** and search for **NavStudio**.
4. Open **NavStudio** and select **Install**. If the search doesn't find it, add it as a custom repository first, as described below.
5. A first install needs no restart: carry on with Part 2. If Home Assistant says it needs a restart, which it does after an update, select **Restart Home Assistant** first.

**If the search doesn't find NavStudio: add it as a custom repository**

New apps wait a while before they join the Marketplace list. Until then, add NavStudio once with its link. After that the Marketplace installs and updates it like anything else.

1. In the Marketplace, select **Add from link**.
2. Paste `https://github.com/Degederon/NavStudio` into **GitHub link**.
3. If a **Type** box shows, set it to **Integration**. Then select **Add**.
4. The first time, Home Assistant asks you to **connect GitHub**. Select **Continue** and enter the code it shows on the GitHub page that opens. You need a free GitHub account.
5. Go on with step 4 above.

**Manual installation**

1. Download this repository as a ZIP: on [the repository page](https://github.com/Degederon/NavStudio), select **Code → Download ZIP**, and unzip it.
2. Copy the `custom_components/navstudio` folder into the `custom_components` folder inside your Home Assistant `config` folder. Create `custom_components` if it doesn't exist.
3. Restart Home Assistant.

### Part 2: Turn on the integration

Installing downloads the files; adding the integration switches it on. If the Marketplace shows a **Set up** button after installing, you can use that instead.

1. Go to **Settings → Devices & services**.
2. Select **+ Add integration** (bottom right).
3. Search for **NavStudio**, select it, then select **Submit**.

### Part 3: Refresh the page

Your browser has to load NavStudio once. After installing, and after every update:

- **Computer:** press **Ctrl + Shift + R** (Mac: **Cmd + Shift + R**) on any Home Assistant page.
- **iPhone or iPad app:** go to **Settings → Companion app → Debugging → Reset frontend cache**, then close and reopen the app.
- **Android app:** go to **Settings → Companion app → Troubleshooting → Reset frontend cache**, then close and reopen the app.

To check it worked: a **palette button** appears at the top of the sidebar, next to the title.

### Part 4: Make your first groups

1. Select the **palette button**.
2. If **Sort it for me** is offered, select **Do it**. Or select **+ New group** and click the items that go in it.
3. Open the **Looks** page and pick a style.
4. Select **Save**.

For each step with pictures, follow the [walkthrough](#walkthrough-your-first-layout) below.

## Walkthrough: your first layout

This walkthrough starts from a plain Home Assistant menu and ends with colored groups, sub-tabs, a live temperature and an alert. The pictures use an example home, so your own names will differ. The red numbers in the pictures match the numbers in the text.

You can't break anything while you try things out. The menu changes as you click, but nothing is kept until you select **Save**.

### 1. Open NavStudio

Select the **palette button** at the top of the sidebar, next to the title. On a phone, open the menu with **☰** first.

Everything in NavStudio is behind this button. The NavStudio page under **Settings → Devices & services** has no options, and that is normal.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/01-palette-button.jpg" alt="A plain Home Assistant sidebar with the palette button marked at the top" width="100%">

### 2. Let NavStudio sort your menu

In the **Sort it for me** box, select **Do it**. NavStudio makes groups such as Weather, Family and Admin from what is in your menu.

If you don't see the box, NavStudio found nothing it could group. Go on to step 3 and make a group yourself.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/02-sort-it-for-me.jpg" alt="The NavStudio editor with the Do it button marked" width="100%">

### 3. Make a group of your own

1. Select **+ New group**.
2. Type a name, such as `Outside`.
3. Click the items that go in it. Blue items are in the group. Click one again to take it out.
4. Pick a color.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/03-new-group.jpg" alt="Making a group called Outside with Garage and Garden in it, in green" width="100%">

### 4. Choose icons

Select the box under **Icon** to open the icon library. Then:

1. Type a word, such as `garden`.
2. Click the icon you like.

To give the whole menu color icons at once, scroll up and select **Use color icons**. The same button turns them back to one color. For icons that move, select **Use Living icons** or **Use Neon icons**.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/04-icon.jpg" alt="Searching the icon library for garden" width="100%">

### 5. Group the tabs of a dashboard

This works on any dashboard with at least two tabs. If yours has only one, skip to step 6.

1. Open **Dashboard tabs**. Choose your dashboard, then select **+ New tab group**.
2. Type a name, such as `Rooms`.
3. Click the tabs that go in it.

The tabs move into a second row under **Rooms**. For a drop-down menu instead, change **Sub-tabs show as**.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/05-sub-tabs.jpg" alt="Living room, Kitchen and Bedroom grouped under one Rooms tab" width="100%">

### 6. Pick a look

1. Open **Looks**.
2. Click a style. This example uses **Aurora**.

Try a few, or select **Surprise me**. **Back to plain** undoes the style and keeps your groups.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/06-looks.jpg" alt="The Looks page with Aurora chosen" width="100%">

### 7. Add a live reading and an alert, then save

Go back to **Left menu**, click the name of an item, and scroll down in its box.

1. Under **Live reading**, type part of a sensor's name and click it in the list. Its value shows next to the item.
2. Under **Flash as an alert**, choose something to watch, such as a stove or a door. Below it, choose when to flash: while it is on or off, or above or below a number.
3. Select **Save**.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/07-live-and-save.jpg" alt="A living room temperature and a stove alert set on My Home, with the Save button marked" width="100%">

### The result

Click a group's name to open or close it. Here the stove is on, so **My Home** flashes red, and rain falls in the **Weather** group because it is raining outside.

<img src="https://raw.githubusercontent.com/Degederon/NavStudio/main/docs/images/walkthrough/08-result.jpg" alt="The finished sidebar with colored groups, sub-tabs, a live temperature and a flashing alert" width="100%">

### Changing it later

Select the palette button again at any time.

| To do this | Do this in the editor |
|---|---|
| Move an item | Drag it by the dots, or click its name and use **Up** and **Down** |
| Make a group quickly | Drop one item onto another |
| Hide an item | Click the eye next to it |
| Bring a hidden item back | Click it under **Not in the menu**, at the bottom of **Left menu** |
| Leave without keeping your changes | **Cancel**, then **Discard changes** |
| Keep a copy of your layout | **More → Save a copy to a file** |
| Start over | **More → Go back to the original menu**, then **Yes, remove them** |

## Using NavStudio

### Sidebar groups

- Select a group's name to open or close it. Each device remembers what you left open.
- In the editor, drag items by the dots. Drop one item onto another to make a group.
- Click an item in the editor to change its name, icon, color, badge or alert.
- The eye hides an item. Hidden items are listed at the bottom of the editor, ready to put back.
- **+ New link** adds a Home Assistant page or a web address, such as your router.

### Dashboard sub-tabs

1. In the editor, open **Dashboard tabs** and choose a dashboard. It needs at least two tabs.
2. Select **+ New tab group** and give it a name.
3. Click the tabs that go in it. You can give each sub-tab its own label.
4. Under **Sub-tabs show as**, choose a second row or a drop-down menu.

While you edit the dashboard itself, Home Assistant shows its normal tabs.

### Dashboard tabs in the sidebar

In the editor, click a dashboard and turn on **Show this dashboard's tabs under it**. A small arrow then opens its tabs in the sidebar.

## Color icons

- **Everything at once:** in the editor, select **Use color icons** on the **Left menu** page. Do the same on the **Dashboard tabs** page for the tabs of a dashboard.
- **One at a time:** click an item, select the box under **Icon**, then pick a subject or search for a word such as `stove`.
- **One color** at the end of the subjects holds Home Assistant's own icons.
- The Living, Neon and weather icons move. They stand still when **Amount of motion** is **Calm** or **Off**, or when your device asks for less motion.

| Subject | Icons |
|---|---|
| Living (moving, drawn for NavStudio) | 252 |
| Neon (moving, drawn for NavStudio) | 252 |
| Smart home (drawn for NavStudio) | 96 |
| Weather (moving), with 48 weather map icons drawn for NavStudio | 246 |
| Objects, travel and places, nature, food, fun and sport, people, faces and hearts, symbols | 1,577 |
| Glossy | 199 |
| Office | 312 |
| Flags | 258 |

### Living and Neon icons

Both sets cover the same 252 subjects: rooms, climate, lights, kitchen, security, energy, water, garden, weather, media, family, travel, apps and holidays. Each icon has one simple movement.

- **Use Living icons** and **Use Neon icons**, next to **Use color icons**, change the whole menu or all tabs of a dashboard in one click. Emoji and other icons you chose yourself stay.
- They are built to keep the menu fast. An icon moves only on the open page and where you point. To let them all move, open the **Looks** page and set **Living and Neon icons** to **Always move**.
- An icon rests, still and gray, while its device is off, idle or at 0. This follows the live value you gave the item. You can turn it off on the **Looks** page.

The color icons are for the sidebar, tabs and sub-tabs. Cards inside your dashboards keep using Home Assistant's icons.

## Looks and effects

| Choice | Options |
|---|---|
| **Shape** | Rounded, pill, square or folder tab |
| **Group headers** | Plain, soft tint, solid color, gradient, glass or outline |
| **Open page effect** | Side bar, glow, pulse, shimmer, flowing color, racing border or none |
| **When you point at it** | Slide, lift, zoom, spotlight, tilt or nothing |
| **Icon movement** | Bounce, spin, wiggle, heartbeat, flip or none |
| **Groups open with** | Slide, cascade, unfold or no animation |
| **Menu background** | Your theme, color wash, gradient or moving aurora |
| **Amount of motion** | Full, calm or off |

## Live badges and alerts

| Setting | What it does |
|---|---|
| **Live reading** | Shows an entity next to the name: a number with its unit, or a dot while it is on or open. |
| **Animated weather** | On a group, choose a `weather` entity to show the temperature and paint the weather into the group. |
| **Flash as an alert** | Flashes while an entity is on or off, or above or below a number you choose. A closed group also flashes for the items inside it. |

## Layouts for each person

Your layout belongs to your Home Assistant user, so it follows you to every device. On the editor's **More** page you can:

- open only one group at a time, start with every group closed, or add a search box
- keep the [HATickerSec](https://github.com/Degederon/HATickerSec) news tickers to 10% of the screen on phones and tablets (on by default; off, up to 50%)
- save your layout to a file, or load one
- go back to the original sidebar
- as an admin, use your layout as the starting layout for everyone who hasn't made their own

## How it works

- NavStudio adds one script to the Home Assistant pages in your browser. The script draws the sidebar and the tabs at the top of a dashboard in place of Home Assistant's own. It does not change Home Assistant's files, your dashboards or your entities.
- Home Assistant has no official way to do this, so an update of Home Assistant can break it. NavStudio then switches the broken part off, and the normal sidebar or tabs come back.
- Your layout is kept in Home Assistant's own per-user settings. NavStudio stores nothing else there.
- The icons can be opened without logging in, like Home Assistant's own icons. They are the same pictures for everyone and say nothing about your home.
- On phones and tablets, and only if you use [HATickerSec](https://github.com/Degederon/HATickerSec), also made by Degederon, NavStudio limits how high its news tickers get. You can change this on the **More** page.

## Troubleshooting

| Problem | Solution |
|---|---|
| There's no palette button | Check that the integration is added ([Part 2](#part-2-turn-on-the-integration)) and refresh as in [Part 3](#part-3-refresh-the-page). The button is hidden while the sidebar is shrunk to icons. |
| **NavStudio** isn't in the **Add integration** list | Restart Home Assistant (**Settings → System**, power icon in the top right), then try again. After a manual installation this is always needed. |
| The sidebar went back to normal after a Home Assistant update | The update may have changed how the sidebar is built, and NavStudio switched itself off. Check for a NavStudio update and [report it](https://github.com/Degederon/NavStudio/issues). |
| Something looks wrong and you want NavStudio out of the way | Add `?navstudio=off` to the end of the address and open it. That page loads without NavStudio. |
| The menu shows few or no pages on a phone or tablet, with HATickerSec installed | Open the editor's **More** page and turn on **Keep the HATickerSec news tickers small**. |
| Nothing moves | The device may have animations turned off, or **Amount of motion** is set to **Off**. |
| An older tablet stutters | Set **Amount of motion** to **Calm** or **Off**, and **Menu background** to **Your theme**. |
| It still looks like the old version after an update | Restart Home Assistant, then refresh as in [Part 3](#part-3-refresh-the-page). |

## Removing NavStudio

Go to **Settings → Devices & services → NavStudio**, open the **⋮** menu and select **Delete**. Refresh the page and the normal sidebar is back.

## Comments and feedback

NavStudio is a concept app, and your comments shape what comes next. Post them on the [Issues page](https://github.com/Degederon/NavStudio/issues):

1. Go to the [Issues page](https://github.com/Degederon/NavStudio/issues) (you need a free GitHub account).
2. Select **New issue**.
3. Give it a short title, describe what you saw or would like, and select **Create**.

When reporting a problem, include your Home Assistant version, your browser or app, and any red lines from the browser console.

## Privacy

- Everything runs inside your own Home Assistant and in your browser. NavStudio makes no internet requests, has no account, and sends no data or statistics anywhere.
- Layouts are stored by Home Assistant with your user settings. Which groups are open is remembered in each browser.

## Contributing

Bug reports and pull requests are welcome. The script and the icon library in `custom_components/navstudio/frontend` are built from `src` and `icons`:

```
npm install
npm run build
npm test
```

## Icon credits

The Living, Neon and smart home icons are part of NavStudio. The others come from these open collections, all under the MIT license. The full notices are in [ICON-LICENSES.md](custom_components/navstudio/ICON-LICENSES.md).

| Icons | Made by |
|---|---|
| Objects to symbols | [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft |
| Glossy | [Fluent UI System Icons](https://github.com/microsoft/fluentui-system-icons) by Microsoft |
| Weather | [Meteocons](https://github.com/basmilius/meteocons) by Bas Milius |
| Office | [Flat Color Icons](https://github.com/icons8/flat-color-icons) by Icons8 |
| Flags | [Circle Flags](https://github.com/HatScripts/circle-flags) by HatScripts |

## License

[MIT](LICENSE) © 2026 Degederon
