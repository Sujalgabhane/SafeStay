// ============================================================
// SafeStay — FCM Notification Service
// ============================================================

import { Message, MulticastMessage } from 'firebase-admin/messaging';
import type { Messaging } from 'firebase-admin/messaging';
import type { AITriageResult, Incident } from '../../shared/types';
import { getCrisisLabel, getSeverityLabel } from '../../shared/utils';

export class FCMService {
  constructor(private messaging: Messaging) {}

  /**
   * Send rich incident assignment notification to a staff member
   */
  async sendIncidentNotification(
    fcmToken: string,
    incidentId: string,
    venueId: string,
    triage: AITriageResult,
    roomNumber: string,
    floorNumber: string
  ): Promise<void> {
    const severityEmoji = ['', '🟢', '🟡', '🟠', '🔴', '🚨'][triage.severity] ?? '🔴';
    const crisisLabel = getCrisisLabel(triage.crisisType);
    const severityLabel = getSeverityLabel(triage.severity);

    const message: Message = {
      token: fcmToken,
      notification: {
        title: `${severityEmoji} ${crisisLabel} — Room ${roomNumber}`,
        body: `${severityLabel} | Floor ${floorNumber} | ${triage.staffBrief.substring(0, 100)}`,
      },
      data: {
        type: 'incident_assigned',
        incidentId,
        venueId,
        crisisType: triage.crisisType,
        severity: String(triage.severity),
        roomNumber,
        floorNumber,
        staffBrief: triage.staffBrief,
        suggestedStaffRole: triage.suggestedStaffRole,
        routeUrl: `safestay://incident/${incidentId}`,
        calmMessage: triage.calmMessage,
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'emergency_channel',
          priority: 'max',
          sound: 'emergency_alert',
          color: triage.severity === 5 ? '#DC2626' : '#F97316',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'emergency_alert.caf',
            badge: 1,
            contentAvailable: true,
          },
        },
        headers: {
          'apns-priority': '10',
          'apns-push-type': 'alert',
        },
      },
    };

    try {
      const response = await this.messaging.send(message);
      console.log(`[FCM] Sent incident notification: ${response}`);
    } catch (err) {
      console.error('[FCM] Failed to send notification:', err);
    }
  }

  /**
   * Send escalation notification to supervisor(s)
   */
  async sendEscalationNotification(
    fcmToken: string,
    incidentId: string,
    incident: Incident,
    tier: 1 | 2
  ): Promise<void> {
    const tierLabel = tier === 1 ? 'ESCALATED — No Response' : '🚨 CRITICAL ESCALATION';
    const body = tier === 2
      ? `Emergency services may be needed. Room ${incident.roomNumber}, Floor ${incident.floorNumber}. Immediate action required.`
      : `No staff responded within threshold. Room ${incident.roomNumber}, Floor ${incident.floorNumber}. Supervisor response needed.`;

    const message: Message = {
      token: fcmToken,
      notification: {
        title: `${tierLabel} — ${getCrisisLabel(incident.crisisType)}`,
        body,
      },
      data: {
        type: tier === 1 ? 'incident_escalated' : 'incident_escalated',
        incidentId,
        venueId: incident.venueId,
        crisisType: incident.crisisType,
        severity: String(incident.severity),
        roomNumber: incident.roomNumber,
        floorNumber: incident.floorNumber,
        staffBrief: incident.staffBrief,
        suggestedStaffRole: 'supervisor',
        routeUrl: `safestay://incident/${incidentId}`,
        calmMessage: incident.calmMessage,
        escalationTier: String(tier),
      },
      android: {
        priority: 'high',
        notification: {
          channelId: 'emergency_channel',
          priority: 'max',
          sound: 'emergency_alert',
          color: '#DC2626',
        },
      },
    };

    try {
      await this.messaging.send(message);
      console.log(`[FCM] Sent escalation (Tier ${tier}) for incident ${incidentId}`);
    } catch (err) {
      console.error('[FCM] Escalation notification failed:', err);
    }
  }

  /**
   * Send multicast notification to multiple staff tokens
   */
  async sendMulticast(
    tokens: string[],
    title: string,
    body: string,
    data: Record<string, string>
  ): Promise<void> {
    if (tokens.length === 0) return;

    const message: MulticastMessage = {
      tokens,
      notification: { title, body },
      data,
      android: {
        priority: 'high',
        notification: { channelId: 'emergency_channel', priority: 'max' },
      },
    };

    try {
      const result = await this.messaging.sendEachForMulticast(message);
      console.log(
        `[FCM] Multicast: ${result.successCount} success, ${result.failureCount} failed`
      );
    } catch (err) {
      console.error('[FCM] Multicast failed:', err);
    }
  }
}
