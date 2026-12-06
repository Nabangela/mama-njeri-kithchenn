# Mama Njeri Kitchen

A responsive, one-page restaurant website for a Kenyan kitchen in Nairobi, built with
**HTML, CSS, JavaScript, PHP and MySQL**. Visitors can browse the menu and book a table;
reservations are validated in the browser (JavaScript) and again on the server (PHP),
then stored in MySQL.

## Sections

Navigation bar · Home banner · About Us · Services · Food & Drinks menu (tabs) · Opening hours
(with live open/closed status) · Image gallery (lightbox) · Special offers · Reservation form ·
Testimonials (slider) · Contact information and map.

## Project structure

```
Mama-Njeri-Kitchen/
├── index.php              redirects http://localhost/Mama-Njeri-Kitchen/ to the site
├── html/index.html        the one-page website
├── css/style.css          all styling (responsive: 992px, 768px and 520px breakpoints)
├── javascript/main.js     navigation, menu tabs, lightbox, slider, hours, form validation
├── php/
│   ├── config.php         database settings + opening hours
│   └── reserve.php        validates and stores reservations (prepared statements)
├── database/schema.sql    creates the database and the `reservations` table
└── images/                hero, about photo and eight gallery photos
```

## Run it locally with XAMPP

1. Install [XAMPP](https://www.apachefriends.org/download.html) (PHP 8.1 or newer).
2. Copy this whole folder into XAMPP's web root so it becomes  
   `C:\xampp\htdocs\Mama-Njeri-Kitchen` (macOS: `/Applications/XAMPP/htdocs/`).
3. Open the **XAMPP Control Panel** and start **Apache** and **MySQL**.
4. Create the database: open <http://localhost/phpmyadmin>, choose the **Import** tab, select
   `database/schema.sql` and click **Import**.  
   (Command line alternative: `mysql -u root < database/schema.sql`)
5. Open <http://localhost/Mama-Njeri-Kitchen/>.

If your MySQL user is not `root` with an empty password, edit `php/config.php`.

> The site must be opened through Apache (`http://localhost/...`), not by double-clicking
> `index.html`, otherwise the form cannot reach the PHP file.

## How a reservation is handled

1. `javascript/main.js` checks every field as the visitor types and again on submit
   (name, email, Kenyan phone number, date within the next 90 days, time inside opening hours,
   1-20 guests, occasion, message length) and shows an error under each wrong field.
2. If everything is valid, the form is sent with `fetch()` to `php/reserve.php`.
3. `php/reserve.php` repeats all the checks (JavaScript can be bypassed), ignores bots that fill
   the hidden honeypot field, and saves the booking with a **prepared statement**.
   The same email cannot book the same date and time twice.
4. The visitor sees a confirmation with a reference such as `MNK-00001`.
   Without JavaScript the form still works: PHP redirects back with a success or error message.

To see the bookings, open phpMyAdmin → `mama_njeri_kitchen` → `reservations`, or run:

```sql
SELECT * FROM mama_njeri_kitchen.reservations ORDER BY created_at DESC;
```

## Images

All pictures live in `images/`:

| File | Used for |
|------|----------|
| `hero.jpg` | home banner background |
| `about-mama-njeri.jpg` | About Us section |
| `gallery-*.jpg` (8 files) | menu dishes and drinks in the photo gallery |

To change a picture, replace the file and keep the same name; the page updates automatically.

### Photo credits

_List the source of each photo here (photographer and website), as the licence requires._

## Put the project on GitHub

1. On <https://github.com/new> create a **public** repository named **Mama-Njeri-Kitchen**
   (do not add a README, .gitignore or licence; this project already has them).
2. In a terminal inside the project folder run (replace `YOUR-USERNAME`):

```bash
git init
git add .
git commit -m "Mama Njeri Kitchen restaurant website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/Mama-Njeri-Kitchen.git
git push -u origin main
```

3. Copy the repository URL, `https://github.com/YOUR-USERNAME/Mama-Njeri-Kitchen`, and paste it
   into the assignment submission box.

## Notes

- The restaurant name, address, phone number, email, prices and testimonials are sample content
  written for this project.
- `php/config.php` uses the default XAMPP database login. Never reuse that on a real server.
