/* Portal settings. Leave supabaseUrl empty to run the demo with made-up data.
   When the real database exists, paste its project URL and publishable (anon) key here. The publishable key is
   designed to be public: access is controlled by the database row-level security rules, not by hiding the key.
   mfaRequired stays false while there are no real users; it must be switched on (and the authenticator step built) before any staff or client data. */
window.PORTAL_CONFIG = { supabaseUrl: "", supabaseKey: "", mfaRequired: false };
