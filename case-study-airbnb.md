# Helping guests find their stay details after they pay

Airbnb iOS app · Self-initiated UX study · Solo · 2026

After I booked a stay on Airbnb, I kept going back to the app for three things: the address, the photos and a way to reach the host. Each of those took longer than it should have.

## The problem

I noticed it on my own trips first. To message my host from a booked trip, I needed 4 taps and 2 full-screen scrolls.

The button sat below the house guide, the cancellation policy and the payment details. The house guide showed up twice, once at the top and once at the bottom.

Two more things got in the way. The Search tabs (Home, Experiences, Services) forgot my choice every time I went back. And once I had paid, the photos lost the room-by-room groups I had used while browsing.

## Was it only me?

I scored each screen against Nielsen's ten usability heuristics. Then I ran short guerrilla tests.

When I asked people to arrange the trip screen themselves, most chose the same order: the place, then check-in, then the host, then the guide.

- 80% never noticed the Home, Experiences and Services tabs
- 30% put the place and its photos first, without a prompt
- 2 → 1 house guides on the trip screen

Small sample, run solo. Read these as signals, not statistics.

## Before and after

**Before:** Message your host took 4 taps and 2 full-screen scrolls. **After:** It is a button on the first screen of the trip. It still takes 4 taps, but there is no scrolling.

Image: user flow from the Figma file. Before: Trips, the booked trip, two full-screen scrolls, Message your host, write and send. After: Trips, the booked trip, Message your host on the first screen, write and send.

The screen now follows what a guest does next: the place and its photos, check-in and checkout, the address, then the host. The house guide appears once, at the end. A guest who is nervous before arrival wants a person first, so the host sits above the guide.

Image: concept mockups made in Figma, before (three screens) and after (one screen).

## Two smaller fixes

**Search remembers your tab.** If you pick Experiences, leave and come back, Experiences is still selected. The tab is your choice, so it should last until you change it. The old reset is why 80% of people never noticed the tabs.

**Photos keep their rooms after you book.** A Photos by room control on the booked trip opens All photos, grouped into the same Bedroom, Kitchen and Living room sections you saw before paying. Paying for a stay shouldn't take away information you already had.

[Visual case study](case-study-airbnb.html) · [Projects](projects.md)
