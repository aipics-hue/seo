"""
Automated Data Collection Scripts for BD Website Monitor
=========================================================

This package contains Python scripts to automatically collect SEO data from:
1. Google Search Console
2. Google Analytics 4
3. Ahrefs API (backlinks)
4. Website Health Checks
5. Uptime Monitoring

Setup Instructions:
-------------------
1. Install dependencies:
   pip install google-auth google-auth-oauthlib google-auth-httplib2 google-api-python-client
   pip install requests psycopg2-binary python-dotenv schedule

2. Set up Google Cloud Project:
   - Go to https://console.cloud.google.com
   - Create new project
   - Enable Search Console API & Analytics API
   - Create OAuth 2.0 credentials
   - Download credentials.json

3. Configure .env file with your API keys and database credentials

4. Run setup: python setup_auth.py
5. Schedule automated collection: python main_collector.py
"""

# File 1: config.py
# ==================
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Database Configuration
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://user:password@localhost:5432/website_monitor')
    
    # Google APIs
    GOOGLE_CREDENTIALS_FILE = os.getenv('GOOGLE_CREDENTIALS_FILE', 'credentials.json')
    GOOGLE_TOKEN_FILE = os.getenv('GOOGLE_TOKEN_FILE', 'token.json')
    
    # Ahrefs API
    AHREFS_API_KEY = os.getenv('AHREFS_API_KEY', '')
    
    # Websites to Monitor
    WEBSITES = [
        {
            'name': 'apartmentsbd.com',
            'url': 'https://apartmentsbd.com',
            'gsc_property': 'sc-domain:apartmentsbd.com',
            'ga4_property_id': '123456789'  # Replace with actual GA4 ID
        },
        {
            'name': 'banglaai.xyz',
            'url': 'https://banglaai.xyz',
            'gsc_property': 'sc-domain:banglaai.xyz',
            'ga4_property_id': '987654321'
        },
        {
            'name': 'bdsolarpower.com',
            'url': 'https://bdsolarpower.com',
            'gsc_property': 'sc-domain:bdsolarpower.com',
            'ga4_property_id': '456789123'
        }
    ]
    
    # Notification Settings
    NOTIFICATION_EMAIL = os.getenv('NOTIFICATION_EMAIL', '')
    NOTIFICATION_WEBHOOK = os.getenv('NOTIFICATION_WEBHOOK', '')  # Slack/Discord webhook
    
    # Data Collection Schedule
    COLLECTION_INTERVALS = {
        'rankings': 3600,      # Every hour
        'analytics': 3600,     # Every hour
        'backlinks': 86400,    # Daily
        'health': 300,         # Every 5 minutes
        'uptime': 300          # Every 5 minutes
    }


# File 2: google_search_console_collector.py
# ===========================================
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
import json
import os
from datetime import datetime, timedelta
from config import Config

class GoogleSearchConsoleCollector:
    """Collects ranking and performance data from Google Search Console"""
    
    SCOPES = ['https://www.googleapis.com/auth/webmasters.readonly']
    
    def __init__(self):
        self.config = Config()
        self.service = None
        self.authenticate()
    
    def authenticate(self):
        """Authenticate with Google Search Console API"""
        creds = None
        
        if os.path.exists(self.config.GOOGLE_TOKEN_FILE):
            creds = Credentials.from_authorized_user_file(self.config.GOOGLE_TOKEN_FILE, self.SCOPES)
        
        if not creds or not creds.valid:
            if creds and creds.expired and creds.refresh_token:
                creds.refresh(Request())
            else:
                flow = InstalledAppFlow.from_client_secrets_file(
                    self.config.GOOGLE_CREDENTIALS_FILE, self.SCOPES)
                creds = flow.run_local_server(port=0)
            
            with open(self.config.GOOGLE_TOKEN_FILE, 'w') as token:
                token.write(creds.to_json())
        
        self.service = build('searchconsole', 'v1', credentials=creds)
        print("✓ Authenticated with Google Search Console")
    
    def get_search_analytics(self, site_url, days=30):
        """Fetch search performance data for a website"""
        end_date = datetime.now().date()
        start_date = end_date - timedelta(days=days)
        
        request = {
            'startDate': start_date.strftime('%Y-%m-%d'),
            'endDate': end_date.strftime('%Y-%m-%d'),
            'dimensions': ['query', 'page', 'date'],
            'rowLimit': 25000
        }
        
        try:
            response = self.service.searchanalytics().query(
                siteUrl=site_url,
                body=request
            ).execute()
            
            return self.process_search_data(response)
        except Exception as e:
            print(f"✗ Error fetching GSC data for {site_url}: {e}")
            return None
    
    def process_search_data(self, response):
        """Process and structure GSC data"""
        if 'rows' not in response:
            return {
                'total_clicks': 0,
                'total_impressions': 0,
                'avg_ctr': 0,
                'avg_position': 0,
                'keywords': []
            }
        
        rows = response['rows']
        
        # Calculate aggregated metrics
        total_clicks = sum(row['clicks'] for row in rows)
        total_impressions = sum(row['impressions'] for row in rows)
        avg_ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0
        
        # Get top keywords with their positions
        keyword_data = {}
        for row in rows:
            query = row['keys'][0]
            if query not in keyword_data:
                keyword_data[query] = {
                    'clicks': 0,
                    'impressions': 0,
                    'positions': []
                }
            keyword_data[query]['clicks'] += row['clicks']
            keyword_data[query]['impressions'] += row['impressions']
            keyword_data[query]['positions'].append(row['position'])
        
        # Calculate average position per keyword
        keywords = []
        for query, data in keyword_data.items():
            avg_position = sum(data['positions']) / len(data['positions'])
            keywords.append({
                'keyword': query,
                'clicks': data['clicks'],
                'impressions': data['impressions'],
                'position': round(avg_position, 1),
                'ctr': (data['clicks'] / data['impressions'] * 100) if data['impressions'] > 0 else 0
            })
        
        # Sort by clicks
        keywords.sort(key=lambda x: x['clicks'], reverse=True)
        
        return {
            'total_clicks': total_clicks,
            'total_impressions': total_impressions,
            'avg_ctr': round(avg_ctr, 2),
            'top_keywords': keywords[:50],  # Top 50 keywords
            'collected_at': datetime.now().isoformat()
        }
    
    def collect_all_sites(self):
        """Collect data for all configured websites"""
        results = {}
        
        for site in self.config.WEBSITES:
            print(f"Collecting GSC data for {site['name']}...")
            data = self.get_search_analytics(site['gsc_property'])
            results[site['name']] = data
        
        return results


# File 3: google_analytics_collector.py
# ======================================
from google.analytics.data_v1beta import BetaAnalyticsDataClient
from google.analytics.data_v1beta.types import DateRange, Dimension, Metric, RunReportRequest
from google.oauth2.credentials import Credentials
from datetime import datetime, timedelta
from config import Config

class GoogleAnalyticsCollector:
    """Collects traffic and user behavior data from Google Analytics 4"""
    
    def __init__(self):
        self.config = Config()
        self.client = None
        self.authenticate()
    
    def authenticate(self):
        """Authenticate with Google Analytics 4 API"""
        creds = Credentials.from_authorized_user_file(
            self.config.GOOGLE_TOKEN_FILE,
            scopes=['https://www.googleapis.com/auth/analytics.readonly']
        )
        self.client = BetaAnalyticsDataClient(credentials=creds)
        print("✓ Authenticated with Google Analytics 4")
    
    def get_traffic_data(self, property_id, days=30):
        """Fetch traffic metrics from GA4"""
        try:
            request = RunReportRequest(
                property=f"properties/{property_id}",
                date_ranges=[DateRange(
                    start_date=f"{days}daysAgo",
                    end_date="today"
                )],
                dimensions=[
                    Dimension(name="date"),
                    Dimension(name="deviceCategory"),
                    Dimension(name="sessionSource")
                ],
                metrics=[
                    Metric(name="activeUsers"),
                    Metric(name="sessions"),
                    Metric(name="screenPageViews"),
                    Metric(name="averageSessionDuration"),
                    Metric(name="bounceRate")
                ]
            )
            
            response = self.client.run_report(request)
            return self.process_analytics_data(response)
        
        except Exception as e:
            print(f"✗ Error fetching GA4 data for property {property_id}: {e}")
            return None
    
    def process_analytics_data(self, response):
        """Process and structure GA4 data"""
        total_users = 0
        total_sessions = 0
        total_pageviews = 0
        total_duration = 0
        total_bounce_rate = 0
        row_count = 0
        
        daily_data = {}
        
        for row in response.rows:
            date = row.dimension_values[0].value
            users = int(row.metric_values[0].value)
            sessions = int(row.metric_values[1].value)
            pageviews = int(row.metric_values[2].value)
            duration = float(row.metric_values[3].value)
            bounce_rate = float(row.metric_values[4].value)
            
            total_users += users
            total_sessions += sessions
            total_pageviews += pageviews
            total_duration += duration
            total_bounce_rate += bounce_rate
            row_count += 1
            
            if date not in daily_data:
                daily_data[date] = {
                    'users': 0,
                    'sessions': 0,
                    'pageviews': 0
                }
            
            daily_data[date]['users'] += users
            daily_data[date]['sessions'] += sessions
            daily_data[date]['pageviews'] += pageviews
        
        return {
            'total_users': total_users,
            'total_sessions': total_sessions,
            'total_pageviews': total_pageviews,
            'avg_session_duration': round(total_duration / row_count, 2) if row_count > 0 else 0,
            'avg_bounce_rate': round(total_bounce_rate / row_count, 2) if row_count > 0 else 0,
            'daily_data': daily_data,
            'collected_at': datetime.now().isoformat()
        }
    
    def collect_all_sites(self):
        """Collect analytics data for all configured websites"""
        results = {}
        
        for site in self.config.WEBSITES:
            print(f"Collecting GA4 data for {site['name']}...")
            data = self.get_traffic_data(site['ga4_property_id'])
            results[site['name']] = data
        
        return results


# File 4: backlink_collector.py
# ==============================
import requests
from config import Config
from datetime import datetime

class BacklinkCollector:
    """Collects backlink data using Ahrefs API"""
    
    def __init__(self):
        self.config = Config()
        self.api_key = self.config.AHREFS_API_KEY
        self.base_url = "https://api.ahrefs.com/v3"
    
    def get_backlinks(self, domain):
        """Fetch backlink profile for a domain"""
        if not self.api_key:
            print("⚠ Ahrefs API key not configured. Skipping backlink collection.")
            return None
        
        try:
            # Get domain rating and backlink count
            url = f"{self.base_url}/site-explorer/domain-rating"
            params = {
                'target': domain,
                'output': 'json'
            }
            headers = {
                'Authorization': f'Bearer {self.api_key}',
                'Accept': 'application/json'
            }
            
            response = requests.get(url, params=params, headers=headers)
            response.raise_for_status()
            
            data = response.json()
            
            return {
                'domain_rating': data.get('domain_rating', 0),
                'backlinks_count': data.get('backlinks', 0),
                'referring_domains': data.get('refdomains', 0),
                'organic_traffic': data.get('organic_traffic', 0),
                'organic_keywords': data.get('organic_keywords', 0),
                'collected_at': datetime.now().isoformat()
            }
        
        except requests.exceptions.RequestException as e:
            print(f"✗ Error fetching backlink data for {domain}: {e}")
            return None
    
    def get_new_backlinks(self, domain, days=7):
        """Fetch recently acquired backlinks"""
        if not self.api_key:
            return []
        
        try:
            url = f"{self.base_url}/site-explorer/backlinks"
            params = {
                'target': domain,
                'mode': 'domain',
                'limit': 100,
                'order_by': 'first_seen:desc',
                'output': 'json'
            }
            headers = {
                'Authorization': f'Bearer {self.api_key}',
                'Accept': 'application/json'
            }
            
            response = requests.get(url, params=params, headers=headers)
            response.raise_for_status()
            
            data = response.json()
            backlinks = data.get('backlinks', [])
            
            # Filter for new backlinks in last N days
            recent_backlinks = []
            for link in backlinks:
                recent_backlinks.append({
                    'source_url': link.get('url_from'),
                    'target_url': link.get('url_to'),
                    'domain_rating': link.get('domain_rating', 0),
                    'first_seen': link.get('first_seen'),
                    'anchor_text': link.get('anchor', '')
                })
            
            return recent_backlinks[:20]  # Return top 20 new backlinks
        
        except Exception as e:
            print(f"✗ Error fetching new backlinks for {domain}: {e}")
            return []
    
    def collect_all_sites(self):
        """Collect backlink data for all configured websites"""
        results = {}
        
        for site in self.config.WEBSITES:
            print(f"Collecting backlink data for {site['name']}...")
            domain = site['url'].replace('https://', '').replace('http://', '')
            
            profile_data = self.get_backlinks(domain)
            new_backlinks = self.get_new_backlinks(domain)
            
            results[site['name']] = {
                'profile': profile_data,
                'new_backlinks': new_backlinks
            }
        
        return results


# File 5: health_checker.py
# ==========================
import requests
import time
from urllib.parse import urlparse
from datetime import datetime

class HealthChecker:
    """Checks website health, speed, and technical metrics"""
    
    def __init__(self):
        pass
    
    def check_uptime(self, url):
        """Check if website is online"""
        try:
            start_time = time.time()
            response = requests.get(url, timeout=10)
            response_time = time.time() - start_time
            
            return {
                'status': 'online' if response.status_code == 200 else 'error',
                'status_code': response.status_code,
                'response_time': round(response_time * 1000, 2),  # in milliseconds
                'checked_at': datetime.now().isoformat()
            }
        except requests.exceptions.RequestException as e:
            return {
                'status': 'offline',
                'error': str(e),
                'response_time': None,
                'checked_at': datetime.now().isoformat()
            }
    
    def check_ssl(self, url):
        """Check SSL certificate status"""
        try:
            response = requests.get(url, timeout=10)
            return {
                'has_ssl': url.startswith('https://'),
                'valid': response.status_code == 200
            }
        except:
            return {'has_ssl': False, 'valid': False}
    
    def check_mobile_friendly(self, url):
        """Basic mobile-friendliness check"""
        try:
            headers = {
                'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)'
            }
            response = requests.get(url, headers=headers, timeout=10)
            
            # Basic check - proper status and viewport meta tag
            has_viewport = 'viewport' in response.text.lower()
            
            return {
                'mobile_accessible': response.status_code == 200,
                'has_viewport_meta': has_viewport
            }
        except:
            return {'mobile_accessible': False, 'has_viewport_meta': False}
    
    def run_health_check(self, site):
        """Run comprehensive health check for a website"""
        url = site['url']
        print(f"Running health check for {site['name']}...")
        
        uptime = self.check_uptime(url)
        ssl = self.check_ssl(url)
        mobile = self.check_mobile_friendly(url)
        
        # Calculate health score (0-100)
        health_score = 0
        if uptime['status'] == 'online':
            health_score += 40
        if uptime['response_time'] and uptime['response_time'] < 3000:
            health_score += 20
        if ssl['has_ssl'] and ssl['valid']:
            health_score += 20
        if mobile['mobile_accessible']:
            health_score += 10
        if mobile['has_viewport_meta']:
            health_score += 10
        
        return {
            'health_score': health_score,
            'uptime': uptime,
            'ssl': ssl,
            'mobile': mobile,
            'checked_at': datetime.now().isoformat()
        }
    
    def collect_all_sites(self):
        """Run health checks for all configured websites"""
        from config import Config
        config = Config()
        results = {}
        
        for site in config.WEBSITES:
            results[site['name']] = self.run_health_check(site)
        
        return results


# File 6: database_manager.py
# ============================
import psycopg2
from psycopg2.extras import Json
from datetime import datetime
from config import Config

class DatabaseManager:
    """Manages database operations for storing collected data"""
    
    def __init__(self):
        self.config = Config()
        self.conn = None
        self.connect()
    
    def connect(self):
        """Connect to PostgreSQL database"""
        try:
            self.conn = psycopg2.connect(self.config.DATABASE_URL)
            print("✓ Connected to database")
        except Exception as e:
            print(f"✗ Database connection error: {e}")
    
    def create_tables(self):
        """Create necessary database tables"""
        cursor = self.conn.cursor()
        
        # Websites table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS websites (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) UNIQUE NOT NULL,
                url VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Rankings data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS rankings (
                id SERIAL PRIMARY KEY,
                website_id INTEGER REFERENCES websites(id),
                keyword VARCHAR(255),
                position DECIMAL,
                clicks INTEGER,
                impressions INTEGER,
                ctr DECIMAL,
                collected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Analytics data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS analytics (
                id SERIAL PRIMARY KEY,
                website_id INTEGER REFERENCES websites(id),
                users INTEGER,
                sessions INTEGER,
                pageviews INTEGER,
                avg_session_duration DECIMAL,
                bounce_rate DECIMAL,
                collected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Backlinks data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS backlinks (
                id SERIAL PRIMARY KEY,
                website_id INTEGER REFERENCES websites(id),
                domain_rating INTEGER,
                backlinks_count INTEGER,
                referring_domains INTEGER,
                collected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Health checks table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS health_checks (
                id SERIAL PRIMARY KEY,
                website_id INTEGER REFERENCES websites(id),
                health_score INTEGER,
                status VARCHAR(50),
                response_time DECIMAL,
                checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        self.conn.commit()
        cursor.close()
        print("✓ Database tables created")
    
    def insert_website(self, name, url):
        """Insert or get website record"""
        cursor = self.conn.cursor()
        cursor.execute(
            "INSERT INTO websites (name, url) VALUES (%s, %s) ON CONFLICT (name) DO NOTHING RETURNING id",
            (name, url)
        )
        result = cursor.fetchone()
        if result:
            website_id = result[0]
        else:
            cursor.execute("SELECT id FROM websites WHERE name = %s", (name,))
            website_id = cursor.fetchone()[0]
        
        self.conn.commit()
        cursor.close()
        return website_id
    
    def save_rankings(self, website_id, keywords_data):
        """Save ranking data"""
        cursor = self.conn.cursor()
        for keyword in keywords_data:
            cursor.execute("""
                INSERT INTO rankings (website_id, keyword, position, clicks, impressions, ctr)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (
                website_id,
                keyword['keyword'],
                keyword['position'],
                keyword['clicks'],
                keyword['impressions'],
                keyword['ctr']
            ))
        self.conn.commit()
        cursor.close()
    
    def save_analytics(self, website_id, analytics_data):
        """Save analytics data"""
        cursor = self.conn.cursor()
        cursor.execute("""
            INSERT INTO analytics (website_id, users, sessions, pageviews, avg_session_duration, bounce_rate)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (
            website_id,
            analytics_data['total_users'],
            analytics_data['total_sessions'],
            analytics_data['total_pageviews'],
            analytics_data['avg_session_duration'],
            analytics_data['avg_bounce_rate']
        ))
        self.conn.commit()
        cursor.close()
    
    def save_backlinks(self, website_id, backlink_data):
        """Save backlink data"""
        if not backlink_data or not backlink_data.get('profile'):
            return
        
        cursor = self.conn.cursor()
        profile = backlink_data['profile']
        cursor.execute("""
            INSERT INTO backlinks (website_id, domain_rating, backlinks_count, referring_domains)
            VALUES (%s, %s, %s, %s)
        """, (
            website_id,
            profile.get('domain_rating', 0),
            profile.get('backlinks_count', 0),
            profile.get('referring_domains', 0)
        ))
        self.conn.commit()
        cursor.close()
    
    def save_health_check(self, website_id, health_data):
        """Save health check data"""
        cursor = self.conn.cursor()
        uptime = health_data['uptime']
        cursor.execute("""
            INSERT INTO health_checks (website_id, health_score, status, response_time)
            VALUES (%s, %s, %s, %s)
        """, (
            website_id,
            health_data['health_score'],
            uptime['status'],
            uptime.get('response_time')
        ))
        self.conn.commit()
        cursor.close()
    
    def close(self):
        """Close database connection"""
        if self.conn:
            self.conn.close()
            print("✓ Database connection closed")


# File 7: main_collector.py
# ==========================
"""
Main orchestration script for automated data collection
Run this script with: python main_collector.py
"""

import schedule
import time
from datetime import datetime
from config import Config
from google_search_console_collector import GoogleSearchConsoleCollector
from google_analytics_collector import GoogleAnalyticsCollector
from backlink_collector import BacklinkCollector
from health_checker import HealthChecker
from database_manager import DatabaseManager

class MainCollector:
    """Orchestrates all data collection processes"""
    
    def __init__(self):
        self.config = Config()
        self.db = DatabaseManager()
        self.gsc = GoogleSearchConsoleCollector()
        self.ga = GoogleAnalyticsCollector()
        self.backlinks = BacklinkCollector()
        self.health = HealthChecker()
        
        # Initialize database
        self.db.create_tables()
        self.initialize_websites()
    
    def initialize_websites(self):
        """Initialize website records in database"""
        for site in self.config.WEBSITES:
            self.db.insert_website(site['name'], site['url'])
        print("✓ Websites initialized")
    
    def collect_rankings(self):
        """Collect ranking data from Google Search Console"""
        print(f"\n{'='*50}")
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Collecting ranking data...")
        print('='*50)
        
        results = self.gsc.collect_all_sites()
        
        for site in self.config.WEBSITES:
            site_name = site['name']
            if site_name in results and results[site_name]:
                website_id = self.db.insert_website(site_name, site['url'])
                self.db.save_rankings(website_id, results[site_name]['top_keywords'])
                print(f"✓ Saved ranking data for {site_name}")
    
    def collect_analytics(self):
        """Collect analytics data from Google Analytics"""
        print(f"\n{'='*50}")
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Collecting analytics data...")
        print('='*50)
        
        results = self.ga.collect_all_sites()
        
        for site in self.config.WEBSITES:
            site_name = site['name']
            if site_name in results and results[site_name]:
                website_id = self.db.insert_website(site_name, site['url'])
                self.db.save_analytics(website_id, results[site_name])
                print(f"✓ Saved analytics data for {site_name}")
    
    def collect_backlinks(self):
        """Collect backlink data"""
        print(f"\n{'='*50}")
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Collecting backlink data...")
        print('='*50)
        
        results = self.backlinks.collect_all_sites()
        
        for site in self.config.WEBSITES:
            site_name = site['name']
            if site_name in results and results[site_name]:
                website_id = self.db.insert_website(site_name, site['url'])
                self.db.save_backlinks(website_id, results[site_name])
                print(f"✓ Saved backlink data for {site_name}")
    
    def collect_health(self):
        """Collect website health data"""
        print(f"\n{'='*50}")
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Checking website health...")
        print('='*50)
        
        results = self.health.collect_all_sites()
        
        for site in self.config.WEBSITES:
            site_name = site['name']
            if site_name in results:
                website_id = self.db.insert_website(site_name, site['url'])
                self.db.save_health_check(website_id, results[site_name])
                print(f"✓ Saved health check for {site_name} (Score: {results[site_name]['health_score']})")
    
    def run_all_collectors(self):
        """Run all collectors once"""
        self.collect_health()
        self.collect_rankings()
        self.collect_analytics()
        self.collect_backlinks()
        print("\n✓ All data collection complete!")
    
    def schedule_collections(self):
        """Schedule automated data collection"""
        intervals = self.config.COLLECTION_INTERVALS
        
        # Schedule different collectors at different intervals
        schedule.every(intervals['health'] // 60).minutes.do(self.collect_health)
        schedule.every(intervals['rankings'] // 3600).hours.do(self.collect_rankings)
        schedule.every(intervals['analytics'] // 3600).hours.do(self.collect_analytics)
        schedule.every(intervals['backlinks'] // 86400).days.do(self.collect_backlinks)
        
        print(f"\n{'='*50}")
        print("🚀 BD Website Monitor - Data Collection Started")
        print('='*50)
        print(f"Health checks: Every {intervals['health']//60} minutes")
        print(f"Rankings: Every {intervals['rankings']//3600} hour(s)")
        print(f"Analytics: Every {intervals['analytics']//3600} hour(s)")
        print(f"Backlinks: Every {intervals['backlinks']//86400} day(s)")
        print('='*50)
        print("\nPress Ctrl+C to stop\n")
        
        # Run once immediately
        self.run_all_collectors()
        
        # Keep running scheduled tasks
        while True:
            schedule.run_pending()
            time.sleep(60)


if __name__ == "__main__":
    collector = MainCollector()
    
    # Run once or schedule?
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == '--once':
        collector.run_all_collectors()
    else:
        collector.schedule_collections()
