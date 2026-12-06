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


