import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ANALYTICS_CONSENT_EVENT, ANALYTICS_CONSENT_KEY, getAnalyticsConsent, saveAnalyticsConsent } from './analytics';

describe('analytics consent storage', () => {
  beforeEach(() => localStorage.clear());

  it('does not infer consent before the visitor makes a choice', () => {
    expect(getAnalyticsConsent()).toBeNull();
  });

  it('persists an explicit choice and announces it to the application', () => {
    const listener = vi.fn();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, listener, { once: true });
    saveAnalyticsConsent('granted');
    expect(localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBe('granted');
    expect(getAnalyticsConsent()).toBe('granted');
    expect(listener).toHaveBeenCalledOnce();
  });

  it('rejects values outside the explicit consent contract', () => {
    expect(() => saveAnalyticsConsent('implicit')).toThrow('Invalid analytics consent value.');
  });
});
