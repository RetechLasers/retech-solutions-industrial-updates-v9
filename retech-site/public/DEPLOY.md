
## Making admin edits permanent (api/content.php)
This package now includes api/content.php. Requirements: PHP hosting
(any cPanel/shared host). Before or after uploading, open
api/content.php and set $SECRET to your admin panel password
(default retech2026). After that: log into Admin on the LIVE site,
edit anything, and it is saved to api/content.json on the server —
visible to every visitor, on every device, permanently. If saves
stop working after you change the admin password in the panel,
update $SECRET in api/content.php to match.
