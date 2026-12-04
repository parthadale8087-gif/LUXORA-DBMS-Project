-- =================================================================
-- LUXORA: Luxury Watch Booking & Management System
-- Comprehensive Database Seed Script (MySQL 8.0+)
-- Password for all seed users: Luxora2026!
-- Bcrypt Hash: $2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK
-- =================================================================

USE `luxora_db`;

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `watch_service_history`;
TRUNCATE TABLE `watch_certificates`;
TRUNCATE TABLE `inventory_transactions`;
TRUNCATE TABLE `payments`;
TRUNCATE TABLE `order_items`;
TRUNCATE TABLE `orders`;
TRUNCATE TABLE `wishlist_items`;
TRUNCATE TABLE `wishlists`;
TRUNCATE TABLE `appointments`;
TRUNCATE TABLE `booking_status_history`;
TRUNCATE TABLE `bookings`;
TRUNCATE TABLE `inventory`;
TRUNCATE TABLE `boutiques`;
TRUNCATE TABLE `watch_images`;
TRUNCATE TABLE `watches`;
TRUNCATE TABLE `watch_categories`;
TRUNCATE TABLE `brands`;
TRUNCATE TABLE `staff`;
TRUNCATE TABLE `customer_profiles`;
TRUNCATE TABLE `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. SEED BOUTIQUES
-- -------------------------------------------------------------
INSERT INTO `boutiques` (`id`, `name`, `code`, `address`, `city`, `state`, `country`, `postal_code`, `phone`, `email`, `opening_hours`, `image_url`) VALUES
(1, 'LUXORA Beverly Hills Flagship', 'BH-RODEO-01', '250 N Rodeo Dr', 'Beverly Hills', 'California', 'United States', '90210', '+1 (310) 555-0199', 'beverlyhills@luxora.com', 'Mon-Sat: 10:00 AM - 7:00 PM', 'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=1200&q=80'),
(2, 'LUXORA Manhattan Salon Privé', 'NY-5TH-02', '740 5th Avenue', 'New York', 'New York', 'United States', '10019', '+1 (212) 555-0144', 'manhattan@luxora.com', 'Mon-Sat: 10:00 AM - 8:00 PM', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80'),
(3, 'LUXORA Geneva Salon Rhône', 'GEN-RHONE-03', 'Rue du Rhône 42', 'Geneva', 'Geneva', 'Switzerland', '1204', '+41 22 555 0188', 'geneva@luxora.com', 'Tue-Sat: 10:00 AM - 6:30 PM', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'),
(4, 'LUXORA Mayfair Gallery', 'LON-MAYF-04', '14 New Bond Street', 'London', 'Greater London', 'United Kingdom', 'W1S 3SX', '+44 20 7946 0920', 'mayfair@luxora.com', 'Mon-Sat: 10:00 AM - 7:00 PM', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80');

-- -------------------------------------------------------------
-- 2. SEED USERS (1 Admin, 5 Staff, 15 Customers)
-- Hash is for: Luxora2026!
-- -------------------------------------------------------------
INSERT INTO `users` (`id`, `email`, `password_hash`, `role`, `is_active`) VALUES
-- Admin
(1, 'admin@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'admin', 1),
-- Staff
(2, 'staff.geneva@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'staff', 1),
(3, 'staff.ny@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'staff', 1),
(4, 'staff.bh@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'staff', 1),
(5, 'staff.london@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'staff', 1),
(6, 'staff.vip@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'staff', 1),
-- Customers (15)
(7, 'alexander.vane@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(8, 'victoria.sterling@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(9, 'marcus.beaumont@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(10, 'sophia.chen@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(11, 'julian.ross@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(12, 'elena.rostova@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(13, 'clara.dupont@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(14, 'liam.oconnor@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(15, 'olivia.wilde@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(16, 'david.kim@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(17, 'natalie.portman@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(18, 'henry.cavill@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(19, 'isabella.moretti@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(20, 'arthur.pendleton@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1),
(21, 'charlotte.sinclair@luxora.com', '$2a$10$iWK5ashm1lKc32BiRQV5peyINQe8AgLyUEMHVS2m.g4h5ZF5w9rqK', 'customer', 1);

-- -------------------------------------------------------------
-- 3. SEED STAFF
-- -------------------------------------------------------------
INSERT INTO `staff` (`id`, `user_id`, `full_name`, `employee_code`, `phone`, `boutique_id`, `designation`, `is_active`) VALUES
(1, 2, 'Henri de Saint-Germain', 'STF-GEN-01', '+41 22 555 0101', 3, 'Head Horologist & Master Watchmaker', 1),
(2, 3, 'Eleanor Vance', 'STF-NYC-02', '+1 (212) 555-0102', 2, 'Senior Client Advisor', 1),
(3, 4, 'Sebastian Vance-Cruz', 'STF-BHL-03', '+1 (310) 555-0103', 1, 'VIP Client Relationship Director', 1),
(4, 5, 'Charles Montgomery', 'STF-LON-04', '+44 20 7946 0104', 4, 'Boutique Curator & Authenticator', 1),
(5, 6, 'Genevieve Laurent', 'STF-VIP-05', '+1 (212) 555-0105', 2, 'Private Salon Concierge', 1);

-- -------------------------------------------------------------
-- 4. SEED CUSTOMER PROFILES (15 Customers)
-- -------------------------------------------------------------
INSERT INTO `customer_profiles` (`id`, `user_id`, `full_name`, `phone`, `address`, `city`, `state`, `pin_code`, `preferred_boutique_id`, `avatar_url`) VALUES
(1, 7, 'Lord Alexander Vane', '+1 (415) 890-1122', '100 Bel Air Crest Rd', 'Los Angeles', 'California', '90077', 1, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'),
(2, 8, 'Victoria Sterling', '+1 (212) 789-3344', '785 Park Avenue, Penthouse B', 'New York', 'New York', '10021', 2, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'),
(3, 9, 'Marcus Beaumont', '+44 20 7123 4567', '22 Grosvenor Square', 'London', 'Greater London', 'W1K 6LF', 4, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'),
(4, 10, 'Dr. Sophia Chen', '+1 (650) 443-8910', '45 Sand Hill Circle', 'Menlo Park', 'California', '94025', 1, 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'),
(5, 11, 'Julian Ross', '+1 (312) 908-1123', '800 N Michigan Ave, Suite 40', 'Chicago', 'Illinois', '60611', 2, 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80'),
(6, 12, 'Elena Rostova', '+41 22 888 7766', 'Chemin de Primerose 18', 'Geneva', 'Geneva', '1206', 3, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80'),
(7, 13, 'Clara Dupont', '+33 1 45 67 89 00', '15 Avenue Montaigne', 'Paris', 'Île-de-France', '75008', 3, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80'),
(8, 14, 'Liam O\'Connor', '+353 1 496 0123', '12 Fitzwilliam Place', 'Dublin', 'Dublin', 'D02', 4, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'),
(9, 15, 'Olivia Wilde-Hart', '+1 (305) 678-9900', '4400 Island Road', 'Miami Beach', 'Florida', '33139', 2, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80'),
(10, 16, 'David Min-Jun Kim', '+1 (206) 555-7722', '1200 Westlake Ave N', 'Seattle', 'Washington', '98109', 1, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80'),
(11, 17, 'Natalie Portman-Blake', '+1 (310) 998-0011', '1040 Sunset Blvd', 'Beverly Hills', 'California', '90210', 1, 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=200&q=80'),
(12, 18, 'Henry Cavill-Smythe', '+44 20 7888 1234', '5 Kensington Palace Gardens', 'London', 'Greater London', 'W8 4QP', 4, 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80'),
(13, 19, 'Isabella Moretti', '+39 02 8765 4321', 'Via Monte Napoleone 8', 'Milan', 'Lombardy', '20121', 3, 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&q=80'),
(14, 20, 'Arthur Pendleton III', '+1 (617) 555-9012', '84 Beacon Street', 'Boston', 'Massachusetts', '02108', 2, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'),
(15, 21, 'Charlotte Sinclair', '+1 (214) 890-4455', '3800 Armstrong Pkwy', 'Dallas', 'Texas', '75205', 1, 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=200&q=80');

-- -------------------------------------------------------------
-- 5. SEED BRANDS (12 Luxury Brands)
-- -------------------------------------------------------------
INSERT INTO `brands` (`id`, `name`, `slug`, `logo_url`, `banner_url`, `country_of_origin`, `founded_year`, `description`, `website_url`) VALUES
(1, 'Rolex', 'rolex', 'https://images.unsplash.com/photo-1565440962783-f87efdea99fd?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1905, 'Synonymous with prestige, precision, and endurance. Rolex creates perpetual chronometers crafted from the finest raw materials.', 'https://www.rolex.com'),
(2, 'Patek Philippe', 'patek-philippe', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1839, 'The pinnacle of Geneva haute horlogerie. You never actually own a Patek Philippe; you merely look after it for the next generation.', 'https://www.patek.com'),
(3, 'Audemars Piguet', 'audemars-piguet', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1875, 'Master of rule-breaking avant-garde horology. Creator of the iconic Royal Oak octagonal luxury sports watch in Le Brassus.', 'https://www.audemarspiguet.com'),
(4, 'Omega', 'omega', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1848, 'Pioneering timekeeping from deep ocean trenches to the surface of the Moon with Co-Axial Master Chronometer precision.', 'https://www.omegawatches.com'),
(5, 'Cartier', 'cartier', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=1400&q=80', 'France', 1847, 'The jeweler of kings and the king of jewelers. Master of geometric watch case design including the timeless Tank and Santos.', 'https://www.cartier.com'),
(6, 'Richard Mille', 'richard-mille', 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 2001, 'A racing machine on the wrist. Revolutionary ergonomics, Carbon TPT, Grade 5 titanium, and extreme shock-resistant tourbillons.', 'https://www.richardmille.com'),
(7, 'IWC Schaffhausen', 'iwc', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1619134778706-7015533a6150?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1868, 'Engineered for men who love precision. Legendary pilot watches and perpetual calendars conceived in Eastern Switzerland.', 'https://www.iwc.com'),
(8, 'Breitling', 'breitling', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1884, 'Dedicated to aviation, maritime exploration, and high-performance chronograph movements with circular slide rules.', 'https://www.breitling.com'),
(9, 'TAG Heuer', 'tag-heuer', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1860, 'Swiss avant-garde since 1860. The definitive motorsport chronograph brand celebrating Monaco, Carrera, and Formula 1.', 'https://www.tagheuer.com'),
(10, 'Tudor', 'tudor', 'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1926, 'Born to dare. Robust, high-grade tool watches crafted under Rolex manufacturing standards with manufacture calibres.', 'https://www.tudorwatch.com'),
(11, 'Jaeger-LeCoultre', 'jaeger-lecoultre', 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1833, 'The Watchmaker of Watchmakers in the Vallée de Joux. Originator of the swivelling Reverso case and master complications.', 'https://www.jaeger-lecoultre.com'),
(12, 'Vacheron Constantin', 'vacheron-constantin', 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=300&q=80', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1400&q=80', 'Switzerland', 1755, 'The world\'s oldest continuously operating watch manufacture. The Holy Trinity of watchmaking marked by the Maltese Cross.', 'https://www.vacheron-constantin.com');

-- -------------------------------------------------------------
-- 6. SEED WATCH CATEGORIES (10 Categories)
-- -------------------------------------------------------------
INSERT INTO `watch_categories` (`id`, `name`, `slug`, `description`, `image_url`) VALUES
(1, 'Dress Watches', 'dress-watches', 'Slim, refined, and exquisite timepieces designed for formal gala attire and black-tie elegance.', 'https://images.unsplash.com/photo-1619134778706-7015533a6150?auto=format&fit=crop&w=600&q=80'),
(2, 'Sports Watches', 'sports-watches', 'Resilient luxury timepieces built with integrated bracelets, steel cases, and high-impact resistance.', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=600&q=80'),
(3, 'Diver Watches', 'diver-watches', 'Submersible nautical instruments engineered for the deep with rotating bezels and luminous markers.', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=600&q=80'),
(4, 'Chronograph Watches', 'chronograph-watches', 'High-precision split-second timing instruments featuring sub-dials, tachymeter bezels, and column wheels.', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=600&q=80'),
(5, 'Automatic Watches', 'automatic-watches', 'Self-winding mechanical movements powered perpetually by the natural kinetic motion of the wearer\'s wrist.', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80'),
(6, 'Skeleton Watches', 'skeleton-watches', 'Mesmerizing open-worked dials showcasing architectural gear trains, bridges, and oscillating balances.', 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?auto=format&fit=crop&w=600&q=80'),
(7, 'Tourbillon Watches', 'tourbillon-watches', 'The ultimate pinnacle of mechanical anti-gravity escapements revolving within a lightweight cage.', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=600&q=80'),
(8, 'Limited Edition Watches', 'limited-edition-watches', 'Individually numbered masterworks produced in strictly restricted quantities for discerning collectors.', 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=600&q=80'),
(9, 'Classic Watches', 'classic-watches', 'Perennial horological icons that transcend fleeting trends, embodying timeless Roman numerals and enamel dials.', 'https://images.unsplash.com/photo-1565440962783-f87efdea99fd?auto=format&fit=crop&w=600&q=80'),
(10, 'Luxury Smart Watches', 'luxury-smart-watches', 'Modern connected luxury horology marrying connected intelligence with grade-5 titanium and sapphire crystals.', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=600&q=80');

-- -------------------------------------------------------------
-- 7. SEED WATCHES (42 Luxury Watch Models)
-- -------------------------------------------------------------
INSERT INTO `watches` (
  `id`, `brand_id`, `category_id`, `model_name`, `reference_number`, `description`, `price`, 
  `movement`, `case_material`, `case_diameter_mm`, `case_thickness_mm`, `dial_color`, 
  `strap_material`, `water_resistance`, `power_reserve_hours`, `crystal_material`, 
  `complications`, `warranty_years`, `release_year`, `gender`, `primary_image_url`, 
  `is_featured`, `is_limited_edition`, `status`
) VALUES
-- Rolex (1-5)
(1, 1, 4, 'Cosmograph Daytona Oyster', '126500LN', 'The benchmark for those with a passion for driving and speed. Features an iconic black Cerachrom bezel and caliber 4131 movement.', 34500.00, 'Automatic', 'Oystersteel', 40.0, 11.9, 'White Panda', 'Oyster Bracelet in Oystersteel', '100m / 330ft', 72, 'Scratch-resistant Sapphire', 'Chronograph, Tachymeter', 5, 2023, 'Unisex', 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(2, 1, 3, 'Submariner Date "Kermit"', '126610LV', 'The archetypal diver watch. Features a unidirectional rotatable Cerachrom green bezel and black dial with large luminescent hour markers.', 15800.00, 'Automatic', 'Oystersteel', 41.0, 12.3, 'Black', 'Oyster Bracelet in Oystersteel', '300m / 1000ft', 70, 'Sapphire with Cyclops lens', 'Date, Unidirectional Bezel', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(3, 1, 5, 'GMT-Master II "Pepsi"', '126710BLRO', 'Designed to show the time in two different time zones simultaneously. Celebrated bidirectional red and blue Cerachrom ceramic bezel.', 21500.00, 'Automatic', 'Oystersteel', 40.0, 12.0, 'Midnight Black', 'Jubilee Five-piece Links', '100m / 330ft', 70, 'Sapphire with Cyclops lens', 'Dual Timezone GMT, Date', 5, 2021, 'Unisex', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(4, 1, 1, 'Day-Date 40 "President"', '228238', 'The ultimate watch of prestige. Crafted exclusively in 18 ct yellow gold with the iconic President bracelet and fluted bezel.', 41800.00, 'Automatic', '18 ct Yellow Gold', 40.0, 12.0, 'Champagne Sunray', '18 ct Yellow Gold President', '100m / 330ft', 70, 'Sapphire with Cyclops lens', 'Day of the week, Date', 5, 2023, 'Unisex', 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(5, 1, 2, 'Explorer II Polar', '226570', 'Engineered to accompany intrepid explorers in extreme conditions with distinct orange 24-hour arrow hand and polar white dial.', 11200.00, 'Automatic', 'Oystersteel', 42.0, 12.5, 'Polar White', 'Oyster Bracelet in Oystersteel', '100m / 330ft', 70, 'Scratch-resistant Sapphire', '24-Hour Display, Date', 5, 2021, 'Men', 'https://images.unsplash.com/photo-1565440962783-f87efdea99fd?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Patek Philippe (6-9)
(6, 2, 2, 'Nautilus Self-Winding Olive Green', '5711/1A-014', 'With its rounded octagonal bezel and horizontally embossed sunburst dial, the Nautilus epitomizes the elegant sports watch since 1976.', 145000.00, 'Automatic', 'Stainless Steel', 40.0, 8.3, 'Sunburst Olive Green', 'Integrated Steel Bracelet', '120m / 400ft', 45, 'Sapphire Crystal Case Back', 'Date, Center Seconds', 5, 2021, 'Unisex', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=800&q=80', 1, 1, 'active'),
(7, 2, 1, 'Grand Complications Perpetual Calendar', '5270P-014', 'Heir to a grand tradition, this platinum chronograph features a perpetual calendar with day, month, leap year, and day/night indication.', 218000.00, 'Manual-wind', '950 Platinum', 41.0, 12.4, 'Emerald Green Lacquered', 'Hand-stitched Alligator Leather', '30m / 100ft', 65, 'Interchangeable Full Back and Sapphire', 'Perpetual Calendar, Chronograph, Moon Phases', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=800&q=80', 1, 1, 'active'),
(8, 2, 2, 'Aquanaut Flyback Chronograph', '5968G-001', 'Young, modern and unexpected. The Aquanaut in 18k white gold with midnight blue embossed dial and matching composite strap.', 78000.00, 'Automatic', '18K White Gold', 42.2, 11.9, 'Midnight Blue Sunburst', 'Midnight Blue Composite', '120m / 400ft', 55, 'Sapphire Crystal', 'Flyback Chronograph, 60-Minute Counter', 5, 2021, 'Men', 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),
(9, 2, 1, 'Calatrava Clous de Paris', '6119R-001', 'The quintessential round dress watch, celebrated for its Guilloché Clous de Paris hobnail bezel and rose gold Dauphine hands.', 32500.00, 'Manual-wind', '18K Rose Gold', 39.0, 8.1, 'Silvery Grained', 'Shiny Dark Chestnut Alligator', '30m / 100ft', 65, 'Sapphire Crystal Front & Back', 'Small Seconds', 5, 2021, 'Unisex', 'https://images.unsplash.com/photo-1619134778706-7015533a6150?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Audemars Piguet (10-13)
(10, 3, 2, 'Royal Oak "Jumbo" Extra-Thin', '16202ST.OO.1240ST.01', 'The pure essence of Gérald Genta\'s 1972 masterwork. Bleu Nuit Nuage 50 Petite Tapisserie dial and Calibre 7121.', 82000.00, 'Automatic', 'Stainless Steel', 39.0, 8.1, 'Bleu Nuit Petite Tapisserie', 'Integrated Stainless Steel', '50m / 165ft', 55, 'Glareproofed Sapphire', 'Date, Hours, Minutes', 5, 2022, 'Unisex', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(11, 3, 6, 'Royal Oak Double Balance Wheel Openworked', '15407ST.OO.1220ST.01', 'Patented geometry with two balance wheels and two hairsprings on the same axis, fully skeletonized by hand in Le Brassus.', 115000.00, 'Automatic', 'Stainless Steel', 41.0, 9.9, 'Openworked Slate Grey', 'Stainless Steel Folding Clasp', '50m / 165ft', 45, 'Glareproofed Sapphire Front & Back', 'Double Balance Openwork, Center Seconds', 5, 2023, 'Men', 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?auto=format&fit=crop&w=800&q=80', 1, 1, 'active'),
(12, 3, 4, 'Royal Oak Offshore Chronograph', '26420SO.OO.A002CA.01', 'Black ceramic bezel, titanium push-pieces, smoked taupe Méga Tapisserie dial and interchangeable black rubber strap.', 44500.00, 'Automatic', 'Stainless Steel & Ceramic', 43.0, 14.4, 'Smoked Taupe Méga Tapisserie', 'Interchangeable Black Rubber', '100m / 330ft', 70, 'Sapphire Crystal', 'Flyback Chronograph, Date', 5, 2021, 'Men', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),
(13, 3, 7, 'Code 11.59 Flying Tourbillon', '26396BC.OO.D002CR.01', 'Double curved sapphire crystal, octagonal middle case, and an awe-inspiring flying tourbillon in 18k white gold.', 165000.00, 'Automatic', '18K White Gold', 41.0, 11.8, 'Smoked Blue Enamel', 'Hand-stitched Alligator Strap', '30m / 100ft', 65, 'Double Curved Sapphire', 'Flying Tourbillon, Central Rotor', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),

-- Omega (14-17)
(14, 4, 4, 'Speedmaster Moonwatch Professional', '310.30.42.50.01.002', 'The legendary Moonwatch certified by NASA for all manned space missions. Calibre 3861 Master Chronometer with sapphire sandwich.', 8000.00, 'Manual-wind', 'Stainless Steel', 42.0, 13.2, 'Step Black Dial', 'Brushed Stainless Steel 5-link', '50m / 165ft', 50, 'Domed Scratch-resistant Sapphire', 'Chronograph, Small Seconds, Tachymeter', 5, 2021, 'Men', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(15, 4, 3, 'Seamaster Diver 300M 007 Edition', '210.90.42.20.01.001', 'Identical to James Bond\'s watch in No Time To Die. Crafted from lightweight Grade 2 Titanium with tropical brown aluminum bezel.', 9900.00, 'Automatic', 'Grade 2 Titanium', 42.0, 13.0, 'Tropical Brown', 'Grade 2 Titanium Mesh', '300m / 1000ft', 55, 'Domed Scratch-resistant Sapphire', 'Helium Escape Valve, Master Chronometer', 5, 2020, 'Men', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),
(16, 4, 5, 'Aqua Terra 150M Shades', '220.10.38.20.13.003', 'Terracotta dial crafted from brass, sun-brushed from the center and lacquered. Powered by Co-Axial Master Chronometer caliber 8800.', 6600.00, 'Automatic', 'Stainless Steel', 38.0, 12.2, 'Terracotta', 'Polished Steel Bracelet', '150m / 500ft', 55, 'Domed Sapphire Crystal', 'Date, 15,000 Gauss Magnetic Resistance', 5, 2023, 'Unisex', 'https://images.unsplash.com/photo-1619134778706-7015533a6150?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),
(17, 4, 1, 'Constellation Globemaster Co-Axial', '130.33.39.21.03.001', 'Features the famous pie-pan dial inspired by the first 1952 Constellation model, surrounded by a fluted hard metal scratchproof bezel.', 7400.00, 'Automatic', 'Stainless Steel & Hard Metal', 39.0, 12.6, 'Sun-brushed Blue Pie-pan', 'Blue Leather Alligator Strap', '100m / 330ft', 60, 'Domed Scratch-resistant Sapphire', 'Date, Master Chronometer', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Cartier (18-21)
(18, 5, 1, 'Tank Louis Cartier Rose Gold', 'WGTA0011', 'The quintessential Art Deco dress watch conceived by Louis Cartier in 1917, featuring sapphire cabochon crown and Roman numerals.', 13800.00, 'Manual-wind', '18K Rose Gold', 33.7, 6.6, 'Silvered Flinqué', 'Semi-matte Grey Alligator', '30m / 100ft', 38, 'Mineral Sapphire Crystal', 'Blued-steel Sword Hands', 8, 2022, 'Unisex', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(19, 5, 2, 'Santos de Cartier Large Model', 'WSSA0030', 'The world\'s first men\'s wristwatch created for Brazilian aviator Alberto Santos-Dumont in 1904. QuickSwitch interchangeable bracelet.', 7950.00, 'Automatic', 'Stainless Steel', 39.8, 9.4, 'Deep Sunray Blue', 'Steel Bracelet & Calfskin Strap', '100m / 330ft', 42, 'Sapphire Crystal', 'Date, QuickSwitch System', 8, 2021, 'Men', 'https://images.unsplash.com/photo-1565440962783-f87efdea99fd?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(20, 5, 6, 'Santos de Cartier Skeleton Noctambule', 'WHSA0009', 'Night-glowing bridges coated with Super-LumiNova. Case in ADLC-coated stainless steel with manual-winding 9612 MC movement.', 31500.00, 'Manual-wind', 'Stainless Steel & Black ADLC', 39.8, 9.1, 'Openworked Roman Bridges', 'Black Alligator & Grey Semi-matte', '100m / 330ft', 72, 'Sapphire Crystal Front & Back', 'Skeletonized Roman Bridges, Luminescent', 8, 2022, 'Men', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),
(21, 5, 9, 'Ballon Bleu de Cartier Diamond Bezel', 'WE902073', 'Floating like a balloon, a cabochon blue sapphire rests gracefully nestled within the protective precious metal crown loop.', 12400.00, 'Automatic', 'Stainless Steel & Diamonds', 33.0, 9.9, 'Silvered Guilloché', 'Stainless Steel Bracelet', '30m / 100ft', 38, 'Sapphire Crystal', 'Brilliant-cut Diamonds, Blued Hands', 8, 2022, 'Women', 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Richard Mille (22-25)
(22, 6, 7, 'RM 67-02 Extra Flat "Mutaz Barshim"', 'RM67-02', 'Ultra-lightweight sports tourbillon weighing only 32 grams including strap, crafted in Quartz TPT and Carbon TPT with titanium baseplate.', 295000.00, 'Automatic', 'Quartz TPT & Carbon TPT', 38.7, 7.8, 'Skeletonized Grade 5 Titanium', 'Seamless Elastic Comfort Strap', '50m / 165ft', 50, 'Sapphire with Double Anti-glare', 'Ultra-flat Calibre CRMA7, Variable Geometry', 5, 2022, 'Unisex', 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=800&q=80', 1, 1, 'active'),
(23, 6, 7, 'RM 11-03 Flyback Chronograph McLaren', 'RM11-03-MCL', 'Forged in Carbon TPT interlaced with Orange Quartz TPT, inspired by the 720S supercar aerodynamic air intake curves.', 385000.00, 'Automatic', 'Carbon TPT & Orange Quartz', 44.5, 16.1, 'Skeletonized Titanium', 'Orange McLaren Rubber Strap', '50m / 165ft', 55, 'Anti-reflective Sapphire', 'Flyback Chronograph, Annual Calendar, 60-min Countdown', 5, 2021, 'Men', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=800&q=80', 1, 1, 'active'),
(24, 6, 6, 'RM 35-03 Automatic Rafael Nadal', 'RM35-03', 'Features the revolutionary butterfly rotor enabling the wearer to interactively adjust rotor inertia according to physical activity.', 240000.00, 'Automatic', 'White Quartz TPT & Carbon TPT', 43.1, 13.1, 'Skeletonized Sapphire Dial', 'White Vented Rubber Strap', '50m / 165ft', 55, 'Sapphire Crystal', 'Patented Butterfly Rotor, Function Selector', 5, 2023, 'Men', 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),
(25, 6, 7, 'RM 07-01 Intergalactic "Dark Night"', 'RM07-01-DN', 'Set with red gold prongs capturing diamonds across a nocturnal Carbon TPT constellation. Exclusively finished in Les Breuleux.', 210000.00, 'Automatic', 'Carbon TPT with 5N Red Gold', 31.4, 11.8, 'Gem-set Black Carbon TPT', 'Black Rubber Strap', '50m / 165ft', 50, 'Sapphire Crystal', 'Variable Geometry Rotor, Gem-set Carbon', 5, 2023, 'Women', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),

-- IWC Schaffhausen (26-28)
(26, 7, 4, 'Pilot\'s Watch Chronograph 41 TOP GUN', 'IW388106', 'High-tech black zirconium oxide ceramic case with titanium case back and Ceratanium push-buttons. Calibre 69385 manufacture movement.', 12300.00, 'Automatic', 'Black Ceramic', 41.9, 14.5, 'Matte Black', 'Black Rubber with Textile Inlay', '100m / 330ft', 46, 'Sapphire Glass, Secured Against Drops', 'Chronograph, Day and Date', 8, 2022, 'Men', 'https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),
(27, 7, 1, 'Portugieser Perpetual Calendar 42', 'IW344202', 'Kurt Klaus perpetual calendar legend engineered into a 42mm 18k 5N gold case with display for date, day, month, and leap year.', 35000.00, 'Automatic', '18K 5N Gold', 42.4, 13.8, 'Silver-plated', 'Dark Brown Santoni Alligator', '30m / 100ft', 60, 'Arched-edge Sapphire Crystal', 'Perpetual Calendar, Perpetual Moon Phase', 8, 2021, 'Men', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(28, 7, 2, 'Ingenieur Automatic 40 Aqua', 'IW328903', 'Designed after Gérald Genta\'s iconic Ingenieur SL of 1976. Distinctive grid pattern aqua dial and soft-iron inner anti-magnetic cage.', 13100.00, 'Automatic', 'Stainless Steel', 40.0, 10.7, 'Aqua Patterned Grid', 'Integrated Stainless Steel', '100m / 330ft', 120, 'Sapphire Crystal', 'Date, Soft-iron Anti-magnetic Case', 8, 2023, 'Unisex', 'https://images.unsplash.com/photo-1619134778706-7015533a6150?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Breitling (29-31)
(29, 8, 4, 'Navitimer B01 Chronograph 43', 'AB0138241C1A1', 'The quintessential aviator timepiece featuring the circular slide rule that revolutionized cockpit navigation in 1952. Caliber 01.', 9600.00, 'Automatic', 'Stainless Steel', 43.0, 13.6, 'Ice Blue with Black Counters', 'Seven-row Stainless Steel', '30m / 100ft', 70, 'Cambered Sapphire, Glareproofed', 'Chronograph, Circular Slide Rule, Date', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(30, 8, 3, 'Superocean Automatic 42 Kelly Slater', 'A173751A1O1S1', 'Co-designed with 11-time surf champion Kelly Slater. Brilliant orange dial and green military rubber strap with square diver hands.', 5200.00, 'Automatic', 'Stainless Steel', 42.0, 12.5, 'Vibrant Orange', 'Dark Green Rubber', '300m / 1000ft', 38, 'Cambered Sapphire Glareproofed', 'Ceramic Inlay Bezel, Luminescent', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),
(31, 8, 1, 'Premier B01 Chronograph 42 Norton', 'AB0118A21B1X1', 'Celebrating Breitling\'s partnership with legendary British motorcycle company Norton. Anthracite dial with vintage gold numerals.', 8800.00, 'Automatic', 'Stainless Steel', 42.0, 13.6, 'Anthracite Black', 'Brown Raw Leather with White Stitching', '100m / 330ft', 70, 'Cambered Sapphire', 'Chronograph, Date, Tachymeter', 5, 2021, 'Men', 'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- TAG Heuer (32-34)
(32, 9, 4, 'Monaco Calibre 11 "Steve McQueen"', 'CAW211P.FC6356', 'The first square, water-resistant automatic chronograph. Immortalized by Steve McQueen in the 1971 classic racing film Le Mans.', 7800.00, 'Automatic', 'Fine-brushed Steel', 39.0, 14.3, 'Sunray Metallic Blue', 'Perforated Black Calfskin Racing', '100m / 330ft', 40, 'Beveled Domed Sapphire', 'Left-sided Crown, Chronograph, Date', 2, 2021, 'Men', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(33, 9, 4, 'Carrera Chronosprint x Porsche', 'CBS2211.FC6545', 'Celebrates the 60th anniversary of the Carrera and 911. Distinct red line on the flange accelerates through the 0-100 km/h sprint.', 9400.00, 'Automatic', 'Polished Steel', 42.0, 14.9, 'Shimmering Silver Glassbox', 'Red-lined Black Calfskin', '100m / 330ft', 80, 'Curved Glassbox Sapphire', 'Chronosprint 100km/h Speed Indication', 2, 2023, 'Men', 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),
(34, 9, 10, 'Connected Calibre E4 Golf Edition', 'SBR8A81.EB0251', 'Ultra-light titanium casing with full-color 2D and 3D golf hole mapping, smart club tracking, and high-resolution OLED touch screen.', 2800.00, 'Quartz', 'Black DLC Grade 2 Titanium', 45.0, 15.3, 'Virtual Customizable Luxury Dials', 'White Rubber with Dimpled Golf Pattern', '50m / 165ft', 24, 'Flat Sapphire Glass', 'GPS, Heart Rate, Golf Scoring & 3D Maps', 2, 2023, 'Unisex', 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Tudor (35-37)
(35, 10, 3, 'Black Bay 58 "Gilt"', 'M79030N-0001', 'A homage to the 1958 Tudor Big Crown Submariner reference 7924. Vintage proportions with manufacture Calibre MT5402.', 4100.00, 'Automatic', 'Stainless Steel', 39.0, 11.9, 'Domed Matte Black with Gilt', 'Riveted Stainless Steel Bracelet', '200m / 660ft', 70, 'Domed Sapphire Crystal', 'COSC Certified Chronometer', 5, 2021, 'Unisex', 'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(36, 10, 5, 'Black Bay Pro Dual Time', 'M79470-0001', 'An adventure tool watch with fixed 24-hour steel bezel and yellow snowflake 24-hour hand showing local and home time simultaneously.', 4400.00, 'Automatic', 'Stainless Steel', 39.0, 14.6, 'Matte Black', 'Stainless Steel with T-fit Clasp', '200m / 660ft', 70, 'Domed Sapphire Crystal', 'Dual Timezone GMT, Date at 3', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),
(37, 10, 4, 'Pelagos FXD Marine Nationale', 'M25707B/1-0001', 'Developed in direct partnership with French Navy combat swimmers. Unique fixed strap bars machined into the titanium monobloc case.', 4300.00, 'Automatic', 'Titanium Monobloc', 42.0, 12.75, 'Navy Blue Matte', 'Navy Blue Fabric with Grey Central Thread', '200m / 660ft', 70, 'Flat Sapphire Crystal', 'Bidirectional Countdown Ceramic Bezel', 5, 2022, 'Men', 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=800&q=80', 0, 1, 'active'),

-- Jaeger-LeCoultre (38-40)
(38, 11, 1, 'Reverso Tribute Monoface Small Seconds', 'Q3978430', 'Born in 1931 on Indian polo fields. The reversible case flips smoothly to protect the sapphire crystal, showcasing a rich burgundy dial.', 11200.00, 'Manual-wind', 'Stainless Steel', 45.6, 8.5, 'Sunray Burgundy Red', 'Casa Fagliano Leather Strap', '30m / 100ft', 42, 'Sapphire Crystal', 'Swiveling Reversible Case, Small Seconds', 8, 2022, 'Men', 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(39, 11, 7, 'Master Ultra Thin Tourbillon Moon', 'Q1692410', 'Merges two celebrated complications: a flying tourbillon at 6 o\'clock and an astronomically accurate moon phase at 12 o\'clock.', 86000.00, 'Automatic', '18K Le Grand Rose Gold', 41.5, 12.1, 'Eggshell White', 'Burgundy Alligator Leather', '50m / 165ft', 45, 'Sapphire Crystal Front & Back', 'Flying Tourbillon, Northern & Southern Moon Phase', 8, 2022, 'Men', 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=800&q=80', 1, 1, 'active'),
(40, 11, 3, 'Polaris Mariner Memovox', 'Q9038180', 'High-performance diving alarm watch compliant with ISO 6425 standards. Signature mechanical chiming school bell alarm.', 19800.00, 'Automatic', 'Stainless Steel', 42.0, 15.6, 'Graduated Ocean Blue Lacquered', 'Stainless Steel Three-link', '300m / 1000ft', 45, 'Domed Sapphire Crystal', 'Mechanical Acoustic Alarm, Inner Rotating Bezel', 8, 2021, 'Men', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80', 0, 0, 'active'),

-- Vacheron Constantin (41-42)
(41, 12, 2, 'Overseas Chronograph "Reverse Panda"', '5500V/110A-B686', 'The traveller\'s companion. Geneva Seal certified with columnar wheel chronograph and quick-release triple interchangeable strap system.', 38200.00, 'Automatic', 'Stainless Steel', 42.5, 13.7, 'Silver and Velvet Black', 'Interchangeable Steel, Calfskin & Rubber', '150m / 500ft', 52, 'Sapphire Crystal Front & Back', 'Geneva Seal, Column Wheel Chronograph, Date', 5, 2023, 'Men', 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=800&q=80', 1, 0, 'active'),
(42, 12, 1, 'Patrimony Manual-Winding Ultra-Thin', '81180/000R-9159', 'Pure minimalist circular geometry inspired by 1950s elegance. Barely 6.79 mm thin in 18k 5N pink gold with circular graining.', 23400.00, 'Manual-wind', '18K 5N Pink Gold', 40.0, 6.79, 'Silvered Opaline', 'Dark Brown Mississippiensis Alligator', '30m / 100ft', 40, 'Sapphire Crystal', 'Hallmark of Geneva Certification', 5, 2021, 'Unisex', 'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?auto=format&fit=crop&w=800&q=80', 0, 0, 'active');

-- -------------------------------------------------------------
-- 8. SEED WATCH IMAGES (Multiple images per watch)
-- -------------------------------------------------------------
INSERT INTO `watch_images` (`watch_id`, `image_url`, `caption`, `display_order`, `is_primary`) VALUES
(1, 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=1200&q=80', 'Front dial close-up', 1, 1),
(1, 'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?auto=format&fit=crop&w=1200&q=80', 'Cerachrom bezel profile', 2, 0),
(1, 'https://images.unsplash.com/photo-1565440962783-f87efdea99fd?auto=format&fit=crop&w=1200&q=80', 'Oysterlock clasp and caseback', 3, 0),
(2, 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=1200&q=80', 'Submariner green bezel front view', 1, 1),
(2, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=80', 'Luminescent dial in low light', 2, 0),
(6, 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=1200&q=80', 'Patek Philippe Nautilus 5711 olive dial', 1, 1),
(6, 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?auto=format&fit=crop&w=1200&q=80', 'Integrated steel bracelet articulation', 2, 0),
(10, 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=1200&q=80', 'Audemars Piguet Royal Oak Jumbo', 1, 1),
(11, 'https://images.unsplash.com/photo-1518131672697-613becd4fab5?auto=format&fit=crop&w=1200&q=80', 'Openworked skeleton balance wheel view', 1, 1),
(14, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=80', 'Speedmaster Professional Moonwatch dial', 1, 1),
(18, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=80', 'Cartier Tank Louis rose gold dial', 1, 1),
(22, 'https://images.unsplash.com/photo-1609587312208-cea54be969e7?auto=format&fit=crop&w=1200&q=80', 'Richard Mille RM 67-02 Barshim case view', 1, 1);

-- -------------------------------------------------------------
-- 9. SEED INVENTORY (38 Serialized Physical Units)
-- -------------------------------------------------------------
INSERT INTO `inventory` (`id`, `watch_id`, `boutique_id`, `serial_number`, `inventory_code`, `status`, `condition_grade`, `purchase_price`, `acquisition_date`, `notes`) VALUES
(1, 1, 1, 'RLX-DAY-88201', 'INV-BH-001', 'available', 'Brand New', 28000.00, '2026-01-10', 'Delivered from Rolex Geneva in sealed factory coffins.'),
(2, 1, 2, 'RLX-DAY-88202', 'INV-NY-002', 'reserved', 'Brand New', 28000.00, '2026-01-15', 'Reserved for private salon viewing.'),
(3, 2, 1, 'RLX-SUB-99411', 'INV-BH-003', 'available', 'Brand New', 12500.00, '2026-01-20', 'Pristine green Cerachrom bezel. Full box & papers.'),
(4, 2, 3, 'RLX-SUB-99412', 'INV-GEN-004', 'available', 'Brand New', 12500.00, '2026-02-01', 'Geneva showroom showcase piece.'),
(5, 3, 2, 'RLX-GMT-77301', 'INV-NY-005', 'sold', 'Brand New', 17000.00, '2026-01-12', 'Sold to VIP client Victoria Sterling.'),
(6, 3, 4, 'RLX-GMT-77302', 'INV-LON-006', 'available', 'Brand New', 17000.00, '2026-02-14', 'Mayfair flagship vault unit.'),
(7, 4, 1, 'RLX-DD-11201', 'INV-BH-007', 'available', 'Brand New', 33000.00, '2026-01-18', 'Solid 18k yellow gold President.'),
(8, 5, 2, 'RLX-EXP-66311', 'INV-NY-008', 'available', 'Brand New', 9000.00, '2026-02-05', 'Polar white dial with orange GMT hand.'),
(9, 6, 3, 'PP-NAUT-55101', 'INV-GEN-009', 'reserved', 'Mint', 120000.00, '2026-01-05', 'Nautilus 5711 Olive Green. High-security vault.'),
(10, 6, 2, 'PP-NAUT-55102', 'INV-NY-010', 'available', 'Brand New', 120000.00, '2026-02-10', 'Unpolished with double factory seals intact.'),
(11, 7, 3, 'PP-COMP-44001', 'INV-GEN-011', 'available', 'Brand New', 180000.00, '2026-01-25', 'Platinum Perpetual Calendar Chronograph.'),
(12, 8, 1, 'PP-AQUA-33101', 'INV-BH-012', 'available', 'Brand New', 62000.00, '2026-02-18', 'White gold Aquanaut chronograph.'),
(13, 9, 4, 'PP-CALA-22101', 'INV-LON-013', 'available', 'Brand New', 26000.00, '2026-01-30', 'Rose gold Clous de Paris.'),
(14, 10, 1, 'AP-RO-99101', 'INV-BH-014', 'available', 'Brand New', 68000.00, '2026-02-02', 'Royal Oak Jumbo Bleu Nuit Petite Tapisserie.'),
(15, 10, 2, 'AP-RO-99102', 'INV-NY-015', 'reserved', 'Brand New', 68000.00, '2026-02-15', 'Reserved for Lord Alexander Vane.'),
(16, 11, 3, 'AP-SKE-88101', 'INV-GEN-016', 'available', 'Brand New', 95000.00, '2026-01-14', 'Double balance openworked skeleton in steel.'),
(17, 12, 4, 'AP-OFF-77101', 'INV-LON-017', 'maintenance', 'Near Mint', 36000.00, '2026-01-22', 'Scheduled for routine chronograph calibration.'),
(18, 13, 3, 'AP-TOU-66101', 'INV-GEN-018', 'available', 'Brand New', 135000.00, '2026-02-01', 'Code 11.59 Flying Tourbillon.'),
(19, 14, 2, 'OMG-SPD-55101', 'INV-NY-019', 'sold', 'Brand New', 6400.00, '2026-01-08', 'Sold with commemorative Lunar Presentation box.'),
(20, 14, 1, 'OMG-SPD-55102', 'INV-BH-020', 'available', 'Brand New', 6400.00, '2026-02-12', 'Moonwatch Professional sapphire sandwich.'),
(21, 15, 4, 'OMG-SM-44101', 'INV-LON-021', 'available', 'Brand New', 7800.00, '2026-01-28', 'No Time To Die titanium edition on mesh.'),
(22, 16, 1, 'OMG-AT-33101', 'INV-BH-022', 'available', 'Brand New', 5200.00, '2026-02-19', 'Terracotta lacquered dial.'),
(23, 18, 2, 'CAR-TNK-22101', 'INV-NY-023', 'available', 'Brand New', 11000.00, '2026-01-16', 'Tank Louis rose gold with manual caliber.'),
(24, 19, 1, 'CAR-SNT-11101', 'INV-BH-024', 'sold', 'Brand New', 6200.00, '2026-01-24', 'Delivered with interchangeable blue calfskin.'),
(25, 20, 3, 'CAR-SKE-99001', 'INV-GEN-025', 'available', 'Brand New', 25000.00, '2026-02-08', 'Santos skeleton noctambule with glowing bridges.'),
(26, 22, 3, 'RM-67-02-001', 'INV-GEN-026', 'reserved', 'Brand New', 240000.00, '2026-01-04', 'Mutaz Barshim high-jump sports edition.'),
(27, 23, 1, 'RM-11-03-002', 'INV-BH-027', 'available', 'Brand New', 310000.00, '2026-01-30', 'McLaren Flyback Chronograph Carbon TPT.'),
(28, 24, 2, 'RM-35-03-003', 'INV-NY-028', 'available', 'Brand New', 195000.00, '2026-02-11', 'Rafael Nadal with butterfly rotor.'),
(29, 26, 4, 'IWC-TOP-88001', 'INV-LON-029', 'available', 'Brand New', 9800.00, '2026-01-19', 'Ceramic TOP GUN pilot chronograph.'),
(30, 27, 3, 'IWC-POR-77001', 'INV-GEN-030', 'available', 'Brand New', 28000.00, '2026-02-03', 'Portugieser Perpetual Calendar 18K gold.'),
(31, 29, 2, 'BRT-NAV-66001', 'INV-NY-031', 'available', 'Brand New', 7600.00, '2026-01-14', 'Navitimer B01 ice blue dial.'),
(32, 30, 1, 'BRT-SUP-55001', 'INV-BH-032', 'available', 'Brand New', 4100.00, '2026-02-16', 'Superocean Kelly Slater edition in orange.'),
(33, 32, 2, 'TAG-MON-44001', 'INV-NY-033', 'available', 'Brand New', 6100.00, '2026-01-27', 'Steve McQueen Monaco Calibre 11.'),
(34, 35, 4, 'TUD-BB-33001', 'INV-LON-034', 'available', 'Brand New', 3200.00, '2026-01-11', 'Black Bay 58 gilt on riveted bracelet.'),
(35, 36, 1, 'TUD-PRO-22001', 'INV-BH-035', 'available', 'Brand New', 3500.00, '2026-02-09', 'Black Bay Pro dual time zone with T-fit.'),
(36, 38, 3, 'JLC-REV-11001', 'INV-GEN-036', 'available', 'Brand New', 8900.00, '2026-01-21', 'Reverso burgundy red with Fagliano strap.'),
(37, 39, 2, 'JLC-TOU-99001', 'INV-NY-037', 'available', 'Brand New', 69000.00, '2026-02-14', 'Master Ultra Thin Tourbillon Moon rose gold.'),
(38, 41, 4, 'VC-OVR-88001', 'INV-LON-038', 'available', 'Brand New', 30500.00, '2026-01-29', 'Vacheron Overseas chronograph reverse panda.');

-- -------------------------------------------------------------
-- 10. SEED BOOKINGS (8 Realistic Sample Bookings)
-- -------------------------------------------------------------
INSERT INTO `bookings` (`id`, `booking_reference`, `customer_id`, `watch_id`, `inventory_id`, `boutique_id`, `assigned_staff_id`, `booking_date`, `preferred_time`, `booking_type`, `status`, `special_instructions`, `cancellation_reason`) VALUES
(1, 'LUX-2026-00001', 1, 1, 1, 1, 3, '2026-11-10', '14:00:00', 'reservation', 'confirmed', 'VIP Champagne service requested for private room.', NULL),
(2, 'LUX-2026-00002', 2, 6, 9, 3, 1, '2026-11-12', '11:30:00', 'reservation', 'confirmed', 'Client is arriving from Paris via private charter.', NULL),
(3, 'LUX-2026-00003', 3, 10, 15, 2, 2, '2026-11-14', '16:00:00', 'reservation', 'confirmed', 'Requesting side-by-side comparison with ref 15407ST.', NULL),
(4, 'LUX-2026-00004', 4, 14, 20, 1, 3, '2026-11-08', '15:00:00', 'viewing', 'pending', 'Interested in testing the Speedmaster wrist feel.', NULL),
(5, 'LUX-2026-00005', 5, 22, 26, 3, 1, '2026-11-15', '13:00:00', 'reservation', 'confirmed', 'Private horological briefing with Master Watchmaker Henri.', NULL),
(6, 'LUX-2026-00006', 6, 2, 4, 3, 1, '2026-10-25', '11:00:00', 'viewing', 'completed', 'Viewing completed. Client decided on Kermit edition.', NULL),
(7, 'LUX-2026-00007', 7, 3, NULL, 4, 4, '2026-10-20', '10:30:00', 'inquiry', 'cancelled', 'Travel plans changed. Requested to reschedule next month.', 'Client schedule conflict due to London Fashion Week'),
(8, 'LUX-2026-00008', 8, 11, 16, 3, 1, '2026-11-18', '17:00:00', 'viewing', 'pending', 'Wishes to observe openworked caliber under loupe.', NULL);

-- -------------------------------------------------------------
-- 11. SEED BOOKING STATUS HISTORY
-- -------------------------------------------------------------
INSERT INTO `booking_status_history` (`booking_id`, `old_status`, `new_status`, `changed_by_user_id`, `comment`) VALUES
(1, NULL, 'pending', 7, 'Booking request created online by customer.'),
(1, 'pending', 'confirmed', 4, 'Confirmed by Sebastian Vance-Cruz. Serial #RLX-DAY-88201 allocated.'),
(2, NULL, 'pending', 8, 'Booking request created online by customer.'),
(2, 'pending', 'confirmed', 2, 'Confirmed by Henri de Saint-Germain. Vault allocation verified.'),
(3, NULL, 'pending', 9, 'Online VIP reservation inquiry.'),
(3, 'pending', 'confirmed', 3, 'Allocated by Eleanor Vance in Manhattan salon.'),
(4, NULL, 'pending', 10, 'Pending staff review at Beverly Hills flagship.'),
(5, NULL, 'pending', 11, 'High-value timepiece reservation created.'),
(5, 'pending', 'confirmed', 2, 'Confirmed with private salon security protocol.'),
(6, NULL, 'pending', 12, 'Booking request created.'),
(6, 'pending', 'confirmed', 2, 'Confirmed for viewing.'),
(6, 'confirmed', 'completed', 2, 'Viewing concluded successfully with client satisfaction.'),
(7, NULL, 'pending', 13, 'Booking request submitted.'),
(7, 'pending', 'cancelled', 13, 'Cancelled by client due to overseas travel itinerary.'),
(8, NULL, 'pending', 14, 'Customer requested openwork demonstration.');

-- -------------------------------------------------------------
-- 12. SEED APPOINTMENTS (6 Realistic Appointments)
-- -------------------------------------------------------------
INSERT INTO `appointments` (`id`, `appointment_reference`, `customer_id`, `boutique_id`, `staff_id`, `appointment_date`, `appointment_time`, `duration_minutes`, `status`, `guest_count`, `notes`) VALUES
(1, 'APT-2026-00001', 1, 1, 3, '2026-11-10', '14:00:00', 90, 'confirmed', 2, 'VIP Client. Escort to Salon Prive with Dom Pérignon.'),
(2, 'APT-2026-00002', 2, 3, 1, '2026-11-12', '11:30:00', 60, 'confirmed', 1, 'Patek Philippe historical models inspection.'),
(3, 'APT-2026-00003', 3, 2, 2, '2026-11-14', '16:00:00', 60, 'confirmed', 2, 'Audemars Piguet sizing and bespoke leather fitting.'),
(4, 'APT-2026-00004', 4, 1, 3, '2026-11-08', '15:00:00', 45, 'scheduled', 1, 'Omega Moonwatch trial and history discussion.'),
(5, 'APT-2026-00005', 6, 3, 1, '2026-10-25', '11:00:00', 60, 'completed', 1, 'Session fulfilled with client purchase recommendation.'),
(6, 'APT-2026-00006', 7, 4, 4, '2026-10-20', '10:30:00', 60, 'cancelled', 1, 'Cancelled at client request.');

-- -------------------------------------------------------------
-- 13. SEED WISHLISTS & WISHLIST ITEMS
-- -------------------------------------------------------------
INSERT INTO `wishlists` (`id`, `customer_id`) VALUES
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5);

INSERT INTO `wishlist_items` (`wishlist_id`, `watch_id`) VALUES
(1, 1), (1, 6), (1, 11),
(2, 6), (2, 7), (2, 18),
(3, 10), (3, 23),
(4, 14), (4, 15),
(5, 22), (5, 24);

-- -------------------------------------------------------------
-- 14. SEED ORDERS & ORDER ITEMS (4 Completed / Processing Orders)
-- -------------------------------------------------------------
INSERT INTO `orders` (`id`, `order_reference`, `customer_id`, `boutique_id`, `total_amount`, `tax_amount`, `status`, `shipping_address`, `notes`) VALUES
(1, 'ORD-2026-00001', 2, 2, 23220.00, 1720.00, 'completed', '785 Park Avenue, Penthouse B, New York, NY 10021', 'White glove insured courier delivery.'),
(2, 'ORD-2026-00002', 1, 1, 8586.00, 636.00, 'completed', '100 Bel Air Crest Rd, Los Angeles, CA 90077', 'In-boutique collection at Beverly Hills.'),
(3, 'ORD-2026-00003', 3, 2, 8640.00, 640.00, 'completed', '22 Grosvenor Square, London W1K 6LF', 'Private courier with biometric security case.'),
(4, 'ORD-2026-00004', 5, 3, 318600.00, 23600.00, 'processing', 'Chemin de Primerose 18, Geneva 1206', 'High-value vault transfer awaiting final customs release.');

INSERT INTO `order_items` (`order_id`, `watch_id`, `inventory_id`, `unit_price`, `quantity`) VALUES
(1, 3, 5, 21500.00, 1),
(2, 19, 24, 7950.00, 1),
(3, 14, 19, 8000.00, 1),
(4, 22, 26, 295000.00, 1);

-- -------------------------------------------------------------
-- 15. SEED PAYMENTS (Academic Simulated Payments)
-- -------------------------------------------------------------
INSERT INTO `payments` (`id`, `payment_reference`, `customer_id`, `booking_id`, `order_id`, `amount`, `payment_method`, `payment_status`, `transaction_reference`, `payment_date`, `notes`) VALUES
(1, 'PAY-2026-00001', 2, NULL, 1, 23220.00, 'card', 'paid', 'TXN-CARD-890123-AMEX', '2026-01-20 14:32:00', 'Amex Centurion Black card processed in full.'),
(2, 'PAY-2026-00002', 1, NULL, 2, 8586.00, 'card', 'paid', 'TXN-CARD-772102-VISA', '2026-01-26 16:15:00', 'Visa Infinite authorized and settled.'),
(3, 'PAY-2026-00003', 3, NULL, 3, 8640.00, 'bank_transfer', 'paid', 'TXN-WIRE-CHASE-00449', '2026-02-02 11:05:00', 'Fedwire domestic bank transfer verified.'),
(4, 'PAY-2026-00004', 1, 1, NULL, 5000.00, 'card', 'paid', 'TXN-DEP-AMEX-99201', '2026-11-01 10:20:00', 'Advance holding deposit for Rolex Daytona reservation.'),
(5, 'PAY-2026-00005', 2, 2, NULL, 10000.00, 'bank_transfer', 'paid', 'TXN-DEP-UBS-33109', '2026-11-02 09:45:00', 'Holding deposit for Patek 5711 Nautilus reservation via UBS Geneva.'),
(6, 'PAY-2026-00006', 5, 5, NULL, 25000.00, 'bank_transfer', 'paid', 'TXN-DEP-CREDSUISS-8812', '2026-11-03 14:10:00', 'Security holding deposit for Richard Mille RM 67-02.'),
(7, 'PAY-2026-00007', 4, 4, NULL, 500.00, 'upi', 'paid', 'TXN-UPI-9820129-ICICI', '2026-11-02 18:00:00', 'Boutique consultation commitment fee.'),
(8, 'PAY-2026-00008', 7, 7, NULL, 1000.00, 'card', 'refunded', 'TXN-REF-VISA-00912', '2026-10-21 12:00:00', 'Full refund issued upon customer booking cancellation.');

-- -------------------------------------------------------------
-- 16. SEED WATCH CERTIFICATES (COSC & Authenticity)
-- -------------------------------------------------------------
INSERT INTO `watch_certificates` (`id`, `watch_id`, `inventory_id`, `certificate_number`, `certificate_type`, `issue_date`, `expiry_date`, `issued_by`, `digital_certificate_url`) VALUES
(1, 1, 1, 'COSC-RLX-2026-9011', 'COSC_chronometer', '2026-01-08', '2031-01-08', 'Contrôle Officiel Suisse des Chronomètres (Bienne)', 'https://luxora.com/certificates/COSC-RLX-2026-9011.pdf'),
(2, 1, 1, 'MFR-RLX-GREEN-0092', 'manufacture_warranty', '2026-01-10', '2031-01-10', 'Rolex SA Geneva', 'https://luxora.com/certificates/MFR-RLX-0092.pdf'),
(3, 6, 9, 'PP-SEAL-GEN-77810', 'origin_authenticity', '2026-01-04', NULL, 'Patek Philippe Poinçon de Genève Registry', 'https://luxora.com/certificates/PP-SEAL-77810.pdf'),
(4, 10, 14, 'AP-CERT-LEBRASS-441', 'manufacture_warranty', '2026-02-01', '2031-02-01', 'Manufacture Audemars Piguet Le Brassus', 'https://luxora.com/certificates/AP-CERT-441.pdf'),
(5, 14, 20, 'METAS-OMG-CHRONO-88', 'COSC_chronometer', '2026-02-10', '2031-02-10', 'Swiss Federal Institute of Metrology (METAS)', 'https://luxora.com/certificates/METAS-OMG-88.pdf'),
(6, 41, 38, 'GENEVA-HALLMARK-VC-01', 'origin_authenticity', '2026-01-28', NULL, 'Bureau de Contrôle des Métaux Précieux de Genève', 'https://luxora.com/certificates/VC-GENEVA-01.pdf');

-- -------------------------------------------------------------
-- 17. SEED WATCH SERVICE HISTORY
-- -------------------------------------------------------------
INSERT INTO `watch_service_history` (`id`, `inventory_id`, `service_date`, `service_type`, `performed_by`, `cost`, `description`, `next_recommended_service_date`) VALUES
(1, 17, '2026-01-25', 'routine_maintenance', 'Henri de Saint-Germain (Master Watchmaker)', 450.00, 'Chronograph resetting zero alignment and amplitude check on Witschi timing machine.', '2028-01-25'),
(2, 5, '2026-01-15', 'waterproof_testing', 'LUXORA Horological Laboratory NY', 200.00, 'Dry vacuum and wet pressure tested up to 10 bar (100m). Passed with zero pressure decay.', '2027-01-15'),
(3, 19, '2026-01-10', 'movement_overhaul', 'Omega Official Service Center', 650.00, 'Pre-delivery inspection, escapement lubrication, and bracelet ultrasonic cleaning.', '2029-01-10');

-- -------------------------------------------------------------
-- 18. SEED NOTIFICATIONS
-- -------------------------------------------------------------
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`, `reference_id`) VALUES
(1, 7, 'Booking Confirmed - Rolex Daytona', 'Your VIP reservation LUX-2026-00001 for the Rolex Daytona has been confirmed at Beverly Hills Flagship.', 'booking', 0, 1),
(2, 8, 'Patek Philippe Reservation Confirmed', 'Your reservation LUX-2026-00002 is confirmed for Nov 12 at Geneva Salon Rhône.', 'booking', 0, 2),
(3, 9, 'Royal Oak Viewing Scheduled', 'We look forward to welcoming you at the Manhattan Salon on Nov 14.', 'appointment', 1, 3),
(4, 1, 'New VIP Reservation Received', 'Lord Alexander Vane has booked Rolex Daytona (LUX-2026-00001).', 'system', 0, 1),
(5, 2, 'Assigned Booking LUX-2026-00002', 'You have been assigned to host Victoria Sterling at Geneva Salon.', 'booking', 0, 2);
