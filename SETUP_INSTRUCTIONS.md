# ==========================================
# Environment Configuration Template
# ==========================================
# Copy this file to .env and fill in your actual values

# Database Configuration
# PostgreSQL connection string
DATABASE_URL=postgresql://username:password@localhost:5432/website_monitor

# Google API Credentials
# Download from: https://console.cloud.google.com/apis/credentials
GOOGLE_CREDENTIALS_FILE=credentials.json
GOOGLE_TOKEN_FILE=token.json

# Ahrefs API
# Get from: https://ahrefs.com/api
AHREFS_API_KEY=your_ahrefs_api_key_here

# Notification Settings
NOTIFICATION_EMAIL=your-email@example.com
NOTIFICATION_WEBHOOK=https://hooks.slack.com/services/YOUR/WEBHOOK/URL

# Website Configuration (can also be in config.py)
# Format: name|url|gsc_property|ga4_property_id
WEBSITE_1=apartmentsbd.com|https://apartmentsbd.com|sc-domain:apartmentsbd.com|123456789
WEBSITE_2=banglaai.xyz|https://banglaai.xyz|sc-domain:banglaai.xyz|987654321
WEBSITE_3=bdsolarpower.com|https://bdsolarpower.com|sc-domain:bdsolarpower.com|456789123


# ==========================================
# SETUP INSTRUCTIONS
# ==========================================

## Step 1: Install Python Dependencies
```bash
pip install google-auth google-auth-oauthlib google-auth-httplib2 google-api-python-client
pip install google-analytics-data
pip install requests psycopg2-binary python-dotenv schedule
```

## Step 2: Set Up Google Cloud Project

1. Go to https://console.cloud.google.com
2. Create a new project (e.g., "BD Website Monitor")
3. Enable APIs:
   - Google Search Console API
   - Google Analytics Data API (GA4)
4. Create OAuth 2.0 Credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth client ID"
   - Application type: "Desktop app"
   - Download credentials.json
   - Place it in your project root directory

## Step 3: Set Up Database

### Option A: Local PostgreSQL
```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib  # Ubuntu/Debian
brew install postgresql  # macOS

# Create database
psql -U postgres
CREATE DATABASE website_monitor;
CREATE USER monitor_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE website_monitor TO monitor_user;
\q
```

### Option B: Cloud Database (Recommended for Production)
- Supabase: https://supabase.com (Free tier available)
- Railway: https://railway.app (Free tier available)
- Heroku Postgres: https://www.heroku.com/postgres

Copy the connection string to your .env file

## Step 4: Configure Ahrefs API (Optional but Recommended)

1. Sign up at https://ahrefs.com
2. Get API access (Standard plan or higher required)
3. Copy your API key to .env file

Note: Without Ahrefs, backlink collection will be skipped, but other features will work.

## Step 5: Authenticate with Google

Run the authentication setup:
```bash
python -c "from google_search_console_collector import GoogleSearchConsoleCollector; GoogleSearchConsoleCollector()"
```

This will:
1. Open your browser
2. Ask you to log in to Google
3. Grant access to Search Console and Analytics
4. Save authentication token

## Step 6: Initialize Database

```bash
python -c "from database_manager import DatabaseManager; db = DatabaseManager(); db.create_tables()"
```

## Step 7: Test Data Collection

Run a single collection cycle to test:
```bash
python main_collector.py --once
```

Expected output:
```
✓ Connected to database
✓ Websites initialized
✓ Authenticated with Google Search Console
✓ Authenticated with Google Analytics 4
==================================================
Checking website health...
==================================================
Running health check for apartmentsbd.com...
✓ Saved health check for apartmentsbd.com (Score: 85)
...
✓ All data collection complete!
```

## Step 8: Start Automated Collection

For continuous monitoring:
```bash
python main_collector.py
```

Or run in background:
```bash
nohup python main_collector.py > collector.log 2>&1 &
```

Or use systemd service (Linux):
```bash
sudo nano /etc/systemd/system/website-monitor.service
```

Content:
```ini
[Unit]
Description=BD Website Monitor Data Collector
After=network.target

[Service]
Type=simple
User=your_username
WorkingDirectory=/path/to/project
ExecStart=/usr/bin/python3 /path/to/project/main_collector.py
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable website-monitor
sudo systemctl start website-monitor
sudo systemctl status website-monitor
```

## Step 9: Access Data via API or Dashboard

The collected data is stored in PostgreSQL. You can:

1. Query directly with SQL
2. Build a REST API (Flask/FastAPI)
3. Connect to the React/React Native dashboard
4. Use data visualization tools (Metabase, Grafana)

Example query to see latest rankings:
```sql
SELECT 
    w.name,
    r.keyword,
    r.position,
    r.clicks,
    r.impressions,
    r.collected_at
FROM rankings r
JOIN websites w ON r.website_id = w.id
WHERE r.collected_at > NOW() - INTERVAL '1 day'
ORDER BY w.name, r.position ASC;
```

## Troubleshooting

### Issue: "google.auth.exceptions.RefreshError"
**Solution**: Delete token.json and re-authenticate

### Issue: "psycopg2.OperationalError: could not connect to server"
**Solution**: Check DATABASE_URL in .env file and PostgreSQL service status

### Issue: "Rate limit exceeded" (Ahrefs)
**Solution**: Reduce collection frequency in config.py

### Issue: No data collected
**Solution**: 
1. Check Google Search Console property names match exactly
2. Verify GA4 property IDs are correct
3. Ensure you have data in GSC and GA4 (websites need to be indexed and have traffic)


## Collection Schedule Customization

Edit `config.py` to change collection frequencies:

```python
COLLECTION_INTERVALS = {
    'rankings': 3600,      # Every hour (in seconds)
    'analytics': 3600,     # Every hour
    'backlinks': 86400,    # Daily (24 hours)
    'health': 300,         # Every 5 minutes
    'uptime': 300          # Every 5 minutes
}
```

## Data Retention

By default, all data is kept indefinitely. To implement data retention:

```sql
-- Delete rankings data older than 90 days
DELETE FROM rankings WHERE collected_at < NOW() - INTERVAL '90 days';

-- Delete analytics data older than 180 days  
DELETE FROM analytics WHERE collected_at < NOW() - INTERVAL '180 days';
```

Create a cron job for automatic cleanup:
```bash
0 0 * * 0 psql $DATABASE_URL -c "DELETE FROM rankings WHERE collected_at < NOW() - INTERVAL '90 days';"
```

## Monitoring the Collector

Check logs:
```bash
tail -f collector.log
```

Monitor database size:
```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Cost Estimates

- **Google APIs**: Free (within quotas: 25,000 queries/day for GSC)
- **PostgreSQL**: Free (local) or $5-15/mo (cloud)
- **Ahrefs API**: $99+/mo (Standard plan)
- **Server**: $5-20/mo (VPS to run collector)

**Total Monthly Cost**: $10-130/mo depending on Ahrefs usage

## Next Steps

1. ✅ Connect React dashboard to PostgreSQL
2. ✅ Build REST API for dashboard
3. ✅ Add email notifications
4. ✅ Set up WhatsApp alerts
5. ✅ Deploy to production server
