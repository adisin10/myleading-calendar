# Booking Calendar – Frontend Internship Task

A responsive booking calendar built using **React (Create React App)**.  
It allows specialists in the UK to define availability in UK time and automatically converts those slots to a user’s **local timezone**.  
The app displays 7-day grids, handles slot selection, and applies 24-hour booking restrictions.

---

##  Features

- Converts **UK time (Europe/London)** → **User’s local timezone**
- Displays a **7-day calendar grid** (starting from tomorrow)
- Allows **slot selection (1–15 slots max)**
- Disables slots within **24 hours** of the current local time
- Highlights selected slots, booked slots, and unavailable days
- **Responsive** & accessible (keyboard navigation + `aria-pressed`)
- **Sticky footer** with “Book Now” button and selected slot summary

---

##  Tech Stack

- **React (Create React App)**
- **JavaScript (ES6+)**
- **date-fns** and **date-fns-tz v3** for timezone conversions
- **CSS** 


##  Available Scripts

In the project directory, you can run:

### `npm start`
Runs the app in development mode.  
Open [http://localhost:3000](http://localhost:3000) in your browser.  
The page reloads automatically on code changes.

### `npm run build`
Builds the app for production inside the `build/` folder.  
Optimizes React for best performance and minifies files.

### `npm test`
Launches the test runner in interactive mode.

### `npm run eject`
**(Optional)** Exposes CRA’s internal configurations for customization.