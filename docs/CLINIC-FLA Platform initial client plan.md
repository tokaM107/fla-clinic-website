# CLINIC-FLA Platform: Scope of Work and Technical Plan (English)

## 1. Introduction and Purpose of the Report

This report, prepared by PixNoise (info@pixnoise.com, 01157320969), explains what will be implemented for **FLA Veterinary Clinic (FLA Clinic)**, a clinic specialized in horses and breeding services (natural and artificial insemination, embryo transfer), operating in the Kingdom of Saudi Arabia.

It is an introductory document describing the scope of work, its stages, and its quality. It does not represent the start of actual implementation, and it includes no prices or timelines. It was prepared based on the submitted work proposal.

## 2. Understanding the Project and Its Goals

The project is a complete digital platform in Arabic and English, achieving the following goals:

- Present the clinic's services, stallions, and mares in a professional way worthy of the field of purebred Arabian horses.
- Enable clients to browse horses, book services, and track the status of each request step by step.
- Provide an admin dashboard to manage all clinic data and site content from one place.
- Build a strong digital presence in search engines to attract horse breeders in Saudi Arabia and the region.

## 3. Reading the Clinic's Identity from Its Instagram Page

By reviewing the clinic's page (account *flaclinic*), the following observations can be drawn, on which the site's visual identity will be built:

- **Bilingual in everything:** Horse names and headings appear in both Arabic and English, which confirms the importance of supporting both languages at high quality.
- **Stallion and pedigree cards:** The clinic shows a card for each stallion with its photo, color (grey, bay, chestnut, etc.), and pedigree tree (sire, dam, and grandparents). This will be turned into interactive profile pages.
- **Stallion service list:** A table of stallion names and each stallion's service fee, which calls for a flexible pricing system editable from the dashboard.
- **Stallion's produce:** Posts showing the stallion's offspring, their achievements, and championships. A section will be dedicated to this on each stallion's page.
- **Vaccination service on the site:** The clinic offers field visits in areas such as Riyadh, Kharj, Muzahmiya, and Rimah. This will be included among the services and booking options.
- **Educational content, initiatives, and news:** For example, an explanatory chart for choosing the best mare for embryo transfer, initiatives supporting breeders, announcements of new doctors joining, and greetings for national and religious occasions.

## 4. Detailed Scope of Work

The site will be implemented using a **Custom Full-Stack Development** approach: the frontend, backend, database, booking system, and dashboard are all built fully customized to the clinic's needs, according to the following stages.

### 4.1 UI/UX Design

- Design the full interface to fit the clinic's identity and the nature of its services.
- Design an easy and clear user experience for visitors.
- Design for compatibility with desktop, tablet, and mobile (Responsive).
- Support Arabic (right-to-left, RTL) and English (left-to-right, LTR) with easy switching between them.
- Design all pages and user flows before starting to code.
- Prepare an interactive prototype, presented to the client for review and approval before implementation, with booking buttons and realistic sample data that can be edited, and without any medical information or final prices.

### 4.2 Main Site Pages

| # | Page | Brief Content |
| --- | --- | --- |
| 1 | Home | Introduction to the clinic, featured services and stallions, and a luxurious visual experience |
| 2 | About Us | The clinic's story, team, and vision |
| 3 | Services | All services with a detailed page for each |
| 4 | Stallions | Browse stallions with filtering, search, and a profile page for each |
| 5 | Mares | Browse mares in the same style |
| 6 | Packages & Pricing | Service packages, their features, and a booking button |
| 7 | Media Gallery | Categorized videos and photos, viewable within the site |
| 8 | How It Works | Explanation of the service stages from booking to result (Bookings page) |
| 9 | Contact Us | Contact form, WhatsApp, and geographic location |

### 4.3 Services Section

The following services are displayed, each with a detailed page including the description, photos, videos, packages, prices, and a booking button:

- Natural Breeding (التلقيح الطبيعي).
- Artificial Insemination (التلقيح الصناعي).
- Semen Services (خدمات السائل المنوي), with Fresh / Chilled / Frozen options (طازج / مبرد / مجمد) selected within the service booking flow.
- Semen collection and analysis (جمع وتحليل السائل المنوي).
- Embryo Transfer (نقل الأجنة).
- Pregnancy examination and follow-up (فحص ومتابعة الحمل).
- Veterinary and reproductive examinations (الفحوصات البيطرية وفحوصات التناسل).
- Horse transportation and delivery (Transportation) (نقل وتوصيل الخيول).
- Vaccination service and field visits (خدمة التطعيم والزيارات الميدانية) in the areas the clinic covers, as determined by the clinic.
- Boarding or accommodation services (خدمات الإقامة أو الإيواء).
- **Show Preparation (تجهيز الخيل للعروض):** Preparing horses to participate in beauty competitions, with its details, stages, and packages as determined by the clinic.
- **Auctions & Sales (المزادات وعروض البيع):** A seasonal, non-permanent informational section, shown only when an auction or sale offer exists and hidden automatically at other times without leaving an empty page. It does not include online bidding, auction management, or sales transactions.

### 4.4 Horses Section: Stallions and Mares

Each horse has a Profile page containing:

- Name, photos, and videos, if available.
- Type, breed, age, color, height, and specifications.
- A visual, organized Pedigree Tree showing sire, dam, and grandparents, similar to the pedigree cards the clinic publishes.
- A "Stallion's Produce" section and achievements and championships, when available.
- Available services and associated prices, and a service booking button.
- **Horse comparison (Compare):** Allows the visitor to choose two or three horses of the same type (stallion with stallion, or mare with mare) and display them side by side in one table, including: photo, breed, age, color, height, pedigree summary, achievements, available services, status, and stallion service fees (for stallions). A compare button is added inside each horse's card and profile page.
- **Horse achievements and championships (if any):** A standalone section showing the championship name, year, rank or title (gold, silver, etc.), the organizing body, and the award photo. The section is hidden automatically if there are no achievements.
- **Stallion's produce (stallions only):** The stallion's offspring, their photos, and their achievements, when available.

### 4.5 Media Gallery

- Videos on horse types and breeds, introducing stallions and mares, explaining the clinic's services, and other educational videos.
- Display videos inside horse pages as well.
- A grid with thumbnails, titles, and categories, with viewing within the site itself. This depends on the size of the added videos.

### 4.6 Booking System

The client goes through the following steps:

1. Choose the service.
2. Choose the stallion or mare, when needed.
3. Choose the package.
4. Specify the horse's location (to select the transport and delivery service, when needed).
5. Choose a suitable appointment.
6. Review booking details and cost.
7. Proceed to payment.

All Success & Error States are also designed, such as a successful booking submission or a data error, so that the experience is clear at every step.

### 4.7 Packages and Pricing

A page for each package showing: name, description, included services, price, features, and a booking button. Prices and packages are managed entirely from the dashboard, allowing the clinic to edit them at any time.

### 4.8 Customer Dashboard

- Personal data.
- My Horses.
- My Bookings and the details of each booking.
- Service Tracking.
- Upcoming appointments.
- Payment and invoice history.
- Notifications.

### 4.9 Service Tracking

A clear Timeline through which the client follows the complete service cycle. Each stage shows its status, date, and notes:

1. Booking created.
2. Booking confirmed.
3. Payment received.
4. Transport appointment set.
5. Horse received.
6. Horse on its way to the clinic.
7. Horse arrived at the clinic.
8. Veterinary examination done.
9. Insemination performed.
10. Follow-up appointment.
11. Pregnancy test result.
12. Service completed, or re-insemination recommended.

### 4.10 Payments

An online payment interface showing service details, the selected package, transport cost, the total, the payment method, payment confirmation, and the transaction and invoice status. The payment service provider and the actual integration mechanism will be determined in agreement with the clinic and after the design is approved.

### 4.11 Admin Dashboard

A professional dashboard with tables, cards, statistics, and add/edit forms, including:

- General statistics and client management.
- Management of stallions, mares, pedigree data, and achievements.
- Management of services, packages, and prices.
- Management of bookings and service delivery stages.
- Management of transport and delivery operations.
- Management of follow-up and veterinary examinations.
- Management of payments and invoices.
- Management of videos, photos, and site content.
- Management of notifications.
- A login and permissions system ensuring each user only accesses what concerns them.
- **Management of seasonal auctions and sale offers:** Creating an auction or sale offer, setting its duration, linking it to participating horses, and activating or hiding it from the dashboard.

## 5. Technical Development

### 5.1 Frontend Development

- Convert the approved design into a real site that responds to all screen sizes.
- Implement the designed interactions, such as menus, buttons, popups, forms, and animations when needed.
- Build pages as organized, reusable Components, to make it easy to add pages and features in the future without rebuilding the interface.
- Build clear Navigation that takes the user to the services and booking system easily.
- Improve performance and the loading speed of pages and images.
- Test compatibility with major browsers.

### 5.2 Backend Development

- **Database:** Organizing client, booking, service, horse, pedigree, and payment data.
- **Booking management:** Receiving requests, saving them, and displaying them to the work team inside the dashboard for follow-up and management.
- **APIs:** Connect the site to the server to send and receive data correctly and securely.
- **Data Validation** before saving or processing it.
- **Permissions and authentication:** Login and defining permissions for each category of users.
- **Security:** Applying the basic measures to protect data and APIs and prevent unauthorized access.
- **Scalable architecture:** Allows adding new services, booking types, reports, and permissions in the future.

### 5.3 Why Custom Development Instead of WordPress?

Given the nature of the project, with a custom dashboard, a booking system, and functions and processes designed specifically for the clinic, implementing it as a custom Full-Stack site is the most suitable. WordPress is better suited to sites based on pages and ready-made content, or functions that can be implemented with plugins and pre-made themes. Here, the need is for functions that reflect the clinic's actual way of working, so the system is built from the start to fit these requirements, rather than adapting the project to a ready-made system that cannot be modified.

## 6. Search Engine Optimization (SEO)

The actual SEO work begins during the publishing phase or after it, but the foundation is prepared from the design and development stage. The plan includes the following.

### 6.1 Keyword Research

- Identify Arabic and English keywords related to horse breeding, artificial insemination, semen freezing, embryo transfer, purebred Arabian horses, and horse clinics in Riyadh and Saudi Arabia.
- Measure search volume and competition before approving the final list.

### 6.2 On-Page SEO

- A unique Title and Meta Description for each page and each language.
- Proper structure of H1, H2, and H3 headings.
- Clear, readable URLs.
- Alt text for all images, and descriptive file names.
- Internal links between services, horses, and packages.

### 6.3 Bilingual SEO

- Set page direction (LTR/RTL) and language in the HTML tags.
- Write the Arabic and English content each in a way that suits it, not just by literal translation.

### 6.4 Technical SEO

- Enable HTTPS.
- sitemap.xml and robots.txt files.
- Excellent mobile compatibility.
- Structured Data / Schema for the veterinary clinic, services, and geographic locations.

### 6.5 Local SEO

- Set up the clinic's Google Business Profile, or improve it if it exists.
- Unify the name, address, and phone data across the site and the clinic's pages.
- Mention the field service areas in the content.

### 6.6 Content and Follow-up

- A dedicated page for each service, and a page for each stallion and mare, so each page becomes an independent search gateway.
- An articles and news section to publish educational content (such as embryo transfer and how to choose mares), similar to what the clinic publishes on Instagram.
- Connect the site to Google Search Console and Google Analytics to track performance, visits, and keyword rankings.

## 7. Testing and Quality Assurance

- Verify that the site works correctly across different browsers and devices.
- Test the basic data and operations, including booking, test payment, and customer management.
- Track the recorded requests and data and verify they appear correctly in the dashboard.
- Fix bugs and problems before launch.

## 8. Deployment, Maintenance, and Support

- Set up the domain and hosting, and deploy the site.
- Set up business email when needed.
- Monitor the site after launch.
- Security updates and basic updates.
- Follow up on recurring subscriptions (domain and hosting) as agreed.

The details of the proposed domain and the hosting options are explained in the separate detailed report submitted previously.

## 9. Important Notes

- Paid advertising is not included in the scope of work.
- Any additional services or modifications outside the agreed scope are discussed and agreed upon separately.
- The number of designs and the type of videos agreed upon depend on what is decided in the design phase.
- All prices and medical information shown in the initial prototype are editable sample data, and the client provides the final information.
- The client's commitment to providing the required content and data on time is a basic condition for the smooth running of the work.

## 10. Information and Content Required from the Client

The quality of the design and content depends on the accuracy of the information the clinic provides. Below are the details of what we need, arranged by section.

### 10.1 Minimum Required Before Starting the Design (UI/UX)

- The logo in a high-quality format (.svg or .png).
- Brand colors and fonts used, and the brand identity guide if available.
- The approved list of services with their Arabic and English names.
- Complete data for at least three stallions and two mares (per items 10.4 and 10.5), to be used as samples in designing the horse pages and pedigree tree.
- Confirmation of the target audience (local breeders, breeders from outside the Kingdom, or both).
- Examples of sites or clinics the client likes, and what they prefer to avoid.
- Initial decisions about online payment (see 10.8).

### 10.2 About the Clinic

- Year of establishment, and number of years of work in the field.
- The clinic's story, vision, mission, and values.
- Licenses, accreditations, and certificates the clinic holds.
- Partners, stables, or cooperating bodies, and their consent to mention their names and logos.
- Names of the medical and administrative team, their qualifications, specializations, and personal photos.
- Numbers or achievements the clinic wants to highlight (number of mares inseminated, number of embryos transferred, success rates), with verification of their accuracy and whether they can be published.
- Client reviews or testimonials, if any, with their consent to publish.

### 10.3 Services

For each service offered, we need:

- The name in Arabic and English, and a brief and detailed description.
- The stages of carrying out the service, and what the client must prepare beforehand (tests, vaccinations, papers).
- Prices and packages and what each package includes.
- The cancellation, modification, and refund policy.
- Illustrative photos and videos for each service.
- **For special services (show preparation and auctions):** The details of what the horse show preparation service includes, the names of the competitions the clinic usually participates in, and the auction mechanism (who organizes them, whether they are in person or online, and the conditions for participation and sale), and whether the clinic wants to display the results of previous auctions.

### 10.4 Stallion Data

For each stallion we need:

| Item | Details |
| --- | --- |
| Name | In Arabic and English |
| Photos and videos | High quality, with confirmation of publishing rights |
| Breed and type | For example: purebred Arabian |
| Date of birth / age |  |
| Color and height |  |
| Registration number or microchip | If the clinic wishes to publish it |
| Pedigree | Sire, dam, and grandparents; at least three generations preferred |
| Achievements and championships | With the year, championship name, rank or title, and organizing body |
| Stallion's produce | Names of offspring, their photos, and their achievements |
| Type of service available | Natural, or Semen Services with fresh, chilled, and frozen options |
| Stallion service fee | With clarification if it varies by type or season |
| Booking conditions | And examinations required from the mare |
| Owner or stable | If the stallion is owned by another party |
| Status | Currently available or unavailable |

### 10.5 Mare Data

We need the same items listed in 10.4, with the following additions:

- Production record (previous foals), if the clinic wishes to display it.
- Whether the mare is part of the embryo transfer program, and whether she is a donor or a recipient.
- The mare's status (available for sale, available for service, display only).
- Achievements and championships, in the same detail given in 10.4.

### 10.6 Transport, Delivery, and Field Visits

- The areas the clinic covers (such as Riyadh, Kharj, Rimah, and others).
- The types of vehicles available, the transport conditions, and horse safety.
- The method of calculating the transport cost (by distance or by region).
- The scope of the field vaccination service and its conditions.

### 10.7 Booking and Service Tracking

- Working hours, available appointments, and daily capacity for each service.
- Who confirms the booking, and within how much time.
- Approval of the proposed service tracking stages, or their modification.
- Who updates the status of each stage inside the dashboard.
- Whether medical notes are shown to the client, and what level of detail is permitted.
- Who receives notifications, and by what means (email, WhatsApp).

### 10.8 Payment and Invoices

- Required payment methods (cards, mada, bank transfer, cash on delivery).
- Whether an advance payment is required, and what percentage.
- Tax invoicing and e-invoicing requirements in the Kingdom; it is advised to verify them with the clinic's accountant.
- The preferred bank account or payment provider.

### 10.9 Marketing and Educational Content

- Ready-made educational articles or materials (such as embryo transfer and choosing mares).
- Frequently asked questions and their answers.
- News, initiatives, and seasonal offers.
- Introductory videos about the clinic and its services.

### 10.10 Contact Information

- The exact address and the clinic's location on the map.
- Phone numbers, WhatsApp, and the official email.
- Working hours and service areas.
- Links to social media accounts.

### 10.11 Legal Aspects and Content Rights

- A privacy policy and terms and conditions, or approval for us to prepare them.
- Consent of the horse owners to publish photos and names of their horses.
- Verification of ownership rights of photos and videos, especially those shot by external parties or photographers outside the clinic.

### 10.12 Bilingual Content

- Determine whether the client will provide the content in both Arabic and English, or in one of them only, and agree on who will handle the translation and review.

### 10.13 SEO Requirements

- A complete list of services with a brief description of each in Arabic and English.
- Stallion and mare data, photos, and pedigrees.
- Address, contact numbers, working hours, and service areas.
- Logo, photos, and videos in high quality.
- Links to social media accounts.
- Access permissions to Google Business Profile, Search Console, and Analytics.

---

*Translation note: parts of the source PDF's extracted text were garbled (pages 4, 6, 9, and 11 to 13) and were reconstructed from the page images, so check those passages against the original for exact wording.*
