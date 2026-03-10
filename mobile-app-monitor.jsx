import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, RefreshControl, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

// Mobile App Version - BD Website Monitor
// Optimized for iOS & Android with React Native

const MobileWebsiteMonitor = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedSite, setSelectedSite] = useState(null);
  const [notifications, setNotifications] = useState(5);

  const screenWidth = Dimensions.get('window').width;

  // Mock data
  const websites = [
    {
      id: 1,
      name: 'apartmentsbd.com',
      shortName: 'Apartments BD',
      status: 'attention',
      currentRank: 3,
      rankChange: 2,
      progress: 75,
      stage: 8,
      stageName: 'SEO Monitoring',
      traffic: '+25%',
      backlinks: 52,
      health: 85,
      icon: '🏢',
      urgentTasks: 2,
      rankingHistory: [
        { value: 15 }, { value: 12 }, { value: 10 },
        { value: 8 }, { value: 6 }, { value: 5 }, { value: 3 }
      ],
      aiInsights: [
        { priority: 'high', text: 'Publish article on "Best Dhaka areas" - keyword opportunity', impact: 'High' },
        { priority: 'medium', text: 'Fix 2 broken backlinks', impact: 'Medium' }
      ]
    },
    {
      id: 2,
      name: 'banglaai.xyz',
      shortName: 'Bangla AI',
      status: 'ontrack',
      currentRank: 12,
      rankChange: 3,
      progress: 60,
      stage: 7,
      stageName: 'Social Engagement',
      traffic: '+15%',
      backlinks: 38,
      health: 78,
      icon: '🔍',
      urgentTasks: 1,
      rankingHistory: [
        { value: 25 }, { value: 22 }, { value: 19 },
        { value: 17 }, { value: 15 }, { value: 13 }, { value: 12 }
      ],
      aiInsights: [
        { priority: 'high', text: 'Content is 25 days old - publish fresh articles', impact: 'High' }
      ]
    },
    {
      id: 3,
      name: 'bdsolarpower.com',
      shortName: 'BD Solar',
      status: 'strong',
      currentRank: 1,
      rankChange: 0,
      progress: 90,
      stage: 10,
      stageName: 'Maintaining Top',
      traffic: '+45%',
      backlinks: 87,
      health: 95,
      icon: '☀️',
      urgentTasks: 0,
      rankingHistory: [
        { value: 3 }, { value: 2 }, { value: 1 },
        { value: 1 }, { value: 1 }, { value: 1 }, { value: 1 }
      ],
      aiInsights: [
        { priority: 'low', text: 'Excellent! Continue current strategy', impact: 'Maintenance' }
      ]
    }
  ];

  const portfolioStats = {
    totalSites: 3,
    avgRanking: 5,
    totalBacklinks: 177,
    avgHealth: 86,
    firstPageSites: 3
  };

  const priorityTasks = [
    { id: 1, site: 'Apartments BD', task: 'Publish 2 blog posts', priority: 'high', eta: '2 days' },
    { id: 2, site: 'Bangla AI', task: 'Setup Facebook automation', priority: 'medium', eta: '1 day' },
    { id: 3, site: 'All Sites', task: 'Weekly backlink audit', priority: 'medium', eta: '3 hours' }
  ];

  const recentNotifications = [
    { id: 1, message: 'apartmentsbd.com moved to #3! 🎉', time: '2h ago', type: 'success' },
    { id: 2, message: 'banglaai.xyz: New backlink detected', time: '5h ago', type: 'info' },
    { id: 3, message: 'Reminder: Update content', time: '1d ago', type: 'warning' },
    { id: 4, message: 'bdsolarpower.com: Traffic spike +15%', time: '1d ago', type: 'success' }
  ];

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 2000);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'strong': return '#10b981';
      case 'ontrack': return '#3b82f6';
      case 'attention': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusBgColor = (status) => {
    switch(status) {
      case 'strong': return '#d1fae5';
      case 'ontrack': return '#dbeafe';
      case 'attention': return '#fef3c7';
      default: return '#f3f4f6';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  // Overview Tab
  const OverviewTab = () => (
    <ScrollView 
      style={styles.tabContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Portfolio Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Sites</Text>
            <Text style={styles.statValue}>{portfolioStats.totalSites}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Avg Rank</Text>
            <Text style={styles.statValue}>#{portfolioStats.avgRanking}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Health</Text>
            <Text style={[styles.statValue, {color: '#10b981'}]}>{portfolioStats.avgHealth}%</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Backlinks</Text>
            <Text style={styles.statValue}>{portfolioStats.totalBacklinks}</Text>
          </View>
        </View>
      </View>

      {/* AI Insights Banner */}
      <View style={styles.section}>
        <View style={styles.aiInsightsBanner}>
          <View style={styles.aiHeader}>
            <Text style={styles.aiIcon}>⚡</Text>
            <Text style={styles.aiTitle}>AI Insights</Text>
          </View>
          <Text style={styles.aiText}>• apartmentsbd.com needs 2 more backlinks for #1</Text>
          <Text style={styles.aiText}>• banglaai.xyz content update overdue</Text>
          <Text style={styles.aiText}>• All sites: Technical health excellent ✓</Text>
        </View>
      </View>

      {/* Website Cards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 Your Websites</Text>
        {websites.map(site => (
          <TouchableOpacity 
            key={site.id}
            style={styles.websiteCard}
            onPress={() => {
              setSelectedSite(site);
              setSelectedTab('details');
            }}
          >
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.websiteIcon}>{site.icon}</Text>
                <View style={styles.websiteTitleContainer}>
                  <Text style={styles.websiteName}>{site.shortName}</Text>
                  <Text style={styles.websiteDomain}>{site.name}</Text>
                </View>
              </View>
              <View style={[styles.statusBadge, {backgroundColor: getStatusBgColor(site.status)}]}>
                <Text style={[styles.statusText, {color: getStatusColor(site.status)}]}>
                  {site.status === 'strong' ? '💪' : site.status === 'ontrack' ? '✓' : '⚠️'}
                </Text>
              </View>
            </View>

            <View style={styles.cardMetrics}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Rank</Text>
                <View style={styles.rankContainer}>
                  <Text style={styles.metricValue}>#{site.currentRank}</Text>
                  {site.rankChange > 0 && (
                    <Text style={styles.rankChange}>↑{site.rankChange}</Text>
                  )}
                </View>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Traffic</Text>
                <Text style={[styles.metricValue, {color: '#10b981'}]}>{site.traffic}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Links</Text>
                <Text style={styles.metricValue}>{site.backlinks}</Text>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Health</Text>
                <Text style={[styles.metricValue, {color: '#3b82f6'}]}>{site.health}</Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Stage {site.stage}/10: {site.stageName}</Text>
                <Text style={styles.progressPercent}>{site.progress}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, {width: `${site.progress}%`}]} />
              </View>
            </View>

            {site.urgentTasks > 0 && (
              <View style={styles.urgentBanner}>
                <Text style={styles.urgentText}>⚠️ {site.urgentTasks} urgent task{site.urgentTasks > 1 ? 's' : ''}</Text>
              </View>
            )}

            <TouchableOpacity style={styles.viewButton}>
              <Text style={styles.viewButtonText}>View Details →</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      {/* Priority Tasks */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📋 Priority Tasks</Text>
        {priorityTasks.map(task => (
          <View key={task.id} style={styles.taskCard}>
            <View style={styles.taskHeader}>
              <View style={[styles.priorityBadge, {backgroundColor: getPriorityColor(task.priority) + '20'}]}>
                <Text style={[styles.priorityText, {color: getPriorityColor(task.priority)}]}>
                  {task.priority.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.taskEta}>{task.eta}</Text>
            </View>
            <Text style={styles.taskSite}>[{task.site}]</Text>
            <Text style={styles.taskDescription}>{task.task}</Text>
            <TouchableOpacity style={styles.startButton}>
              <Text style={styles.startButtonText}>Start →</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  // Site Details Tab
  const SiteDetailsTab = () => {
    if (!selectedSite) return null;

    return (
      <ScrollView style={styles.tabContent}>
        <View style={styles.detailsHeader}>
          <TouchableOpacity 
            onPress={() => setSelectedTab('overview')}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <View style={styles.detailsTitleContainer}>
            <Text style={styles.detailsIcon}>{selectedSite.icon}</Text>
            <View>
              <Text style={styles.detailsTitle}>{selectedSite.shortName}</Text>
              <Text style={styles.detailsDomain}>{selectedSite.name}</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Rank</Text>
              <View style={styles.rankContainer}>
                <Text style={styles.statValue}>#{selectedSite.currentRank}</Text>
                {selectedSite.rankChange > 0 && (
                  <Text style={styles.rankChange}>↑{selectedSite.rankChange}</Text>
                )}
              </View>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Traffic</Text>
              <Text style={[styles.statValue, {color: '#10b981'}]}>{selectedSite.traffic}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Backlinks</Text>
              <Text style={styles.statValue}>{selectedSite.backlinks}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Health</Text>
              <Text style={[styles.statValue, {color: '#3b82f6'}]}>{selectedSite.health}/100</Text>
            </View>
          </View>
        </View>

        {/* Ranking Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 Ranking Trend (30 Days)</Text>
          <View style={styles.chartCard}>
            <LineChart
              data={{
                labels: ['D1', 'D5', 'D10', 'D15', 'D20', 'D25', 'D30'],
                datasets: [{
                  data: selectedSite.rankingHistory.map(d => d.value)
                }]
              }}
              width={screenWidth - 48}
              height={220}
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
                style: { borderRadius: 16 },
                propsForDots: {
                  r: '6',
                  strokeWidth: '2',
                  stroke: '#3b82f6'
                }
              }}
              bezier
              style={styles.chart}
            />
          </View>
        </View>

        {/* Stage Progress */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Stage {selectedSite.stage}/10</Text>
          <View style={styles.stageCard}>
            <Text style={styles.stageName}>{selectedSite.stageName}</Text>
            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Progress</Text>
                <Text style={styles.progressPercent}>{selectedSite.progress}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, {width: `${selectedSite.progress}%`}]} />
              </View>
            </View>
            
            <View style={styles.stageTasksContainer}>
              <Text style={styles.stageTasksTitle}>✓ Completed (2)</Text>
              <Text style={styles.stageTasksTitle}>⏳ In Progress (1)</Text>
              <Text style={styles.stageTasksTitle}>○ Not Started (1)</Text>
            </View>
          </View>
        </View>

        {/* AI Recommendations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ AI Recommendations</Text>
          {selectedSite.aiInsights.map((insight, idx) => (
            <View 
              key={idx}
              style={[
                styles.insightCard,
                {borderLeftColor: getPriorityColor(insight.priority)}
              ]}
            >
              <View style={styles.insightHeader}>
                <View style={[styles.priorityBadge, {backgroundColor: getPriorityColor(insight.priority) + '20'}]}>
                  <Text style={[styles.priorityText, {color: getPriorityColor(insight.priority)}]}>
                    {insight.priority.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.insightImpact}>Impact: {insight.impact}</Text>
              </View>
              <Text style={styles.insightText}>{insight.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  // Notifications Tab
  const NotificationsTab = () => (
    <ScrollView style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔔 Recent Notifications</Text>
        {recentNotifications.map(notif => (
          <View key={notif.id} style={styles.notificationCard}>
            <View style={[
              styles.notificationDot,
              {backgroundColor: notif.type === 'success' ? '#10b981' : notif.type === 'warning' ? '#f59e0b' : '#3b82f6'}
            ]} />
            <View style={styles.notificationContent}>
              <Text style={styles.notificationMessage}>{notif.message}</Text>
              <Text style={styles.notificationTime}>{notif.time}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerTitleContainer}>
            <View style={styles.appIcon}>
              <Text style={styles.appIconText}>📊</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>BD Website Monitor</Text>
              <Text style={styles.headerSubtitle}>AI-Powered SEO</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Text style={styles.notificationIcon}>🔔</Text>
            {notifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{notifications}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabBar}>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'overview' && styles.activeTab]}
            onPress={() => setSelectedTab('overview')}
          >
            <Text style={[styles.tabText, selectedTab === 'overview' && styles.activeTabText]}>
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'details' && styles.activeTab]}
            onPress={() => selectedSite ? setSelectedTab('details') : null}
          >
            <Text style={[styles.tabText, selectedTab === 'details' && styles.activeTabText]}>
              Details
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, selectedTab === 'notifications' && styles.activeTab]}
            onPress={() => setSelectedTab('notifications')}
          >
            <Text style={[styles.tabText, selectedTab === 'notifications' && styles.activeTabText]}>
              Alerts
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      {selectedTab === 'overview' && <OverviewTab />}
      {selectedTab === 'details' && <SiteDetailsTab />}
      {selectedTab === 'notifications' && <NotificationsTab />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingTop: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appIconText: {
    fontSize: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationIcon: {
    fontSize: 24,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#3b82f6',
  },
  tabText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flex: 1,
    minWidth: '47%',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  aiInsightsBanner: {
    backgroundColor: '#6366f1',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  aiIcon: {
    fontSize: 20,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  aiText: {
    fontSize: 13,
    color: '#ffffff',
    marginBottom: 4,
    lineHeight: 20,
  },
  websiteCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  websiteIcon: {
    fontSize: 32,
  },
  websiteTitleContainer: {
    flex: 1,
  },
  websiteName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  websiteDomain: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  rankContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rankChange: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3b82f6',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 3,
  },
  urgentBanner: {
    backgroundColor: '#fef3c7',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  urgentText: {
    fontSize: 12,
    color: '#92400e',
    fontWeight: '600',
  },
  viewButton: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  taskCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    marginBottom: 12,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  taskEta: {
    fontSize: 12,
    color: '#64748b',
  },
  taskSite: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  taskDescription: {
    fontSize: 14,
    color: '#1e293b',
    marginBottom: 12,
  },
  startButton: {
    backgroundColor: '#f1f5f9',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#3b82f6',
    fontWeight: '600',
    fontSize: 13,
  },
  detailsHeader: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  backButton: {
    marginBottom: 12,
  },
  backButtonText: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
  },
  detailsTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailsIcon: {
    fontSize: 40,
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  detailsDomain: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
  },
  chart: {
    borderRadius: 16,
  },
  stageCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
  },
  stageName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  stageTasksContainer: {
    marginTop: 12,
    gap: 8,
  },
  stageTasksTitle: {
    fontSize: 13,
    color: '#64748b',
  },
  insightCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderLeftWidth: 4,
    padding: 16,
    marginBottom: 12,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightImpact: {
    fontSize: 11,
    color: '#64748b',
  },
  insightText: {
    fontSize: 14,
    color: '#1e293b',
    lineHeight: 20,
  },
  notificationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 12,
  },
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  notificationContent: {
    flex: 1,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#1e293b',
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#64748b',
  },
});

export default MobileWebsiteMonitor;
