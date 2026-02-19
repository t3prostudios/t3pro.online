# **App Name**: Praxis Connect

## Core Features:

- Secure Client Portal Access: A minimalist split-screen landing page directing users to either 'New Clients' (shop) or 'Existing Clients' (directory). The directory features a searchable A-Z list of clients with a passcode-protected modal for accessing individual client portals.
- Multifaceted Client Dashboard: A comprehensive dashboard within the client portal, featuring navigation for 'Overview', 'Files' (Digital Vault), 'Billing', and 'Messages'. The Digital Vault presents assets in a grid view for downloading.
- Dynamic Service Shop: A public-facing shop interface with a category toggle bar (e.g., 'All', 'Digital', 'Home', 'Auto') and service cards, each with a 'Book & Pay' button integrating with Stripe Checkout.
- Firestore Client Data Management: Utilizes a Firestore 'clients' collection to store detailed information including client names, slugs, passcodes, projects (with title, status, type, lastUpdated), assets (with fileName, downloadUrl, category), and invoices (with amount, dueDate, status, stripeLink).
- Firestore Service Catalog: Manages available services using a Firestore 'services' collection, defining each service by its category, title, price, and detailed description.
- AI-Powered Service Log Summaries: An AI tool integrated into the client portal's 'Service Log' which automatically generates concise, professional summaries for project updates and task completions, enhancing client communication.
- Firebase Hosting & Security Rules: Deploys the application on Firebase Hosting and implements robust Firebase Security Rules to ensure that sensitive client data in Firestore is only accessible with appropriate authentication or known document IDs.

## Style Guidelines:

- For a premium dark-mode aesthetic, the primary interactive elements are a sophisticated, bright blue (#A3C6F2), conveying trust and modernity. The background is a very dark, subtly cool gray (#16191C), providing deep contrast. An energetic, yet refined cyan (#19C9E6) is used as an accent for calls to action and highlights, drawing the user's eye.
- Headline font: 'Space Grotesk' (sans-serif) to impart a techy, modern, and distinct feel suitable for a high-end service business. Body font: 'Inter' (sans-serif) for optimal readability and a neutral, professional appearance across all text content.
- Modern, clean, and functionally descriptive icons will be used throughout, particularly for navigation, file types in the Digital Vault, and service categories.
- A responsive 'split-screen' layout for the landing page transitions to dashboard-style interfaces and a clean grid-view for file display. Modals are designed to blur the background for focus.
- Subtle, fluid animations on interactive elements, page transitions, and content loading will enhance the premium user experience without being distracting.