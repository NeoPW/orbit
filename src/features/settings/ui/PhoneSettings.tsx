import { TriangleAlert } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { midSentence } from '../../../core/dates/friendly.ts';
import { useFormatDate } from '../../../core/dates/useFormatDate.ts';
import { BottomSheet } from '../../../core/ui/components/BottomSheet.tsx';
import { PageHeader } from '../../../core/ui/components/PageHeader.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { ThemeSwitcher } from '../../../core/ui/components/ThemeSwitcher.tsx';
import { THEMES } from '../../../core/ui/themes.ts';
import { formatDateTime } from '../../sync/domain/format.ts';
import { FAILURE_REASONS } from '../../sync/domain/failure.ts';
import { SyncPanel } from '../../sync/ui/SyncPanel.tsx';
import { useSync } from '../../sync/ui/SyncRunner.tsx';
import { LeadDaysField, TimeSetting } from './ReminderSettings.tsx';
import { TargetField } from './ReviewSettings.tsx';
import { SettingGroup, SettingRow, SwitchRow } from './SettingRow.tsx';
import { SpreadColours } from './SpreadColours.tsx';
import { useExampleData } from './useExampleData.ts';
import { BLOCKED_NOTE, BROWSER_NOTE, useReminderSettings, WEEKDAYS } from './useReminderSettings.ts';
import styles from './PhoneSettings.module.css';

type Open = 'theme' | 'reminderTime' | 'reviewDay' | 'reviewTime' | 'leadDays' | 'target' | 'sync';

const TITLES = {
  reminderTime: 'Default reminder time',
  reviewTime: 'Weekly review time',
  leadDays: 'Deadline lead time',
  target: 'Weekly hour target',
};

/** Settings on the phone: grouped rows with their value; a row opens its choice or field in a sheet. */
export function PhoneSettings() {
  const { settings, loaded, save, reminds, blocked, review } = useReminderSettings();
  const sync = useSync();
  const formatDate = useFormatDate();
  const at = (time: Date | string) => formatDateTime(time, (date) => midSentence(formatDate(date)));
  const [open, setOpen] = useState<Open | null>(null);
  const close = () => setOpen(null);
  if (!loaded) return null;

  const theme = THEMES.find((t) => t.id === settings.theme) ?? THEMES[0];
  const { lastSuccess, lastFailure } = sync.state;
  const failure = sync.connected ? lastFailure : null;
  const field = open === 'reminderTime' || open === 'reviewTime' || open === 'leadDays' || open === 'target' ? open : null;

  return (
    <div className={styles.page}>
      <PageHeader title="Settings" />
      {failure && (
        <button type="button" className={styles.alert} onClick={() => setOpen('sync')}>
          <TriangleAlert aria-hidden="true" />
          <span className={styles.text}>
            <span>Sync failed: {FAILURE_REASONS[failure.reason]}</span>
            <span className={styles.description}>{at(failure.at)}</span>
          </span>
        </button>
      )}
      <SettingGroup title="Appearance">
        <SettingRow
          label="Theme"
          value={
            <>
              {theme.name}
              <span
                className={styles.swatch}
                style={{ '--ground': theme.ground, '--accent': theme.accent } as CSSProperties}
                aria-hidden="true"
              />
            </>
          }
          onClick={() => setOpen('theme')}
        />
        <SpreadColours
          trigger={(ask) => (
            <SettingRow label="Spread colours" description="New colours for active projects, goals and areas" onClick={ask} />
          )}
        />
      </SettingGroup>
      <SettingGroup title="Reminders">
        {reminds ? (
          <SwitchRow
            label="Reminders"
            description={blocked ? BLOCKED_NOTE : undefined}
            checked={settings.remindersOn}
            onChange={(on) => void save('remindersOn', on)}
          />
        ) : (
          <p className={styles.row}>{BROWSER_NOTE}</p>
        )}
        <SettingRow label={TITLES.reminderTime} value={settings.reminderTime} onClick={() => setOpen('reminderTime')} />
        {review && (
          <>
            <SettingRow
              label="Weekly review day"
              value={WEEKDAYS[settings.reviewDay - 1]?.label}
              onClick={() => setOpen('reviewDay')}
            />
            <SettingRow label={TITLES.reviewTime} value={settings.reviewTime} onClick={() => setOpen('reviewTime')} />
          </>
        )}
        <SettingRow
          label={TITLES.leadDays}
          value={settings.leadDays === 1 ? '1 day' : `${settings.leadDays} days`}
          onClick={() => setOpen('leadDays')}
        />
      </SettingGroup>
      <SettingGroup title="Review">
        <SettingRow
          label={TITLES.target}
          value={settings.weeklyTargetHours === null ? undefined : `${settings.weeklyTargetHours} h`}
          onClick={() => setOpen('target')}
        />
      </SettingGroup>
      {sync.loaded && (
        <SettingGroup title="Sync">
          <SettingRow
            label="Sync server"
            description={sync.connected && lastSuccess ? `Last synced ${at(lastSuccess)}` : undefined}
            value={sync.connected ? 'Connected' : 'Not connected'}
            onClick={() => setOpen('sync')}
          />
        </SettingGroup>
      )}
      {import.meta.env.DEV && <ExampleDataRow />}

      {open === 'theme' && (
        <BottomSheet label="Theme" title="Theme" onClose={close}>
          <ThemeSwitcher
            showNames
            list
            value={settings.theme}
            onChange={(id) => {
              void save('theme', id);
              close();
            }}
          />
        </BottomSheet>
      )}
      {open === 'reviewDay' && (
        <BottomSheet label="Weekly review day" title="Weekly review day" onClose={close}>
          {WEEKDAYS.map((day) => (
            <button
              key={day.value}
              type="button"
              className={styles.option}
              aria-pressed={day.value === String(settings.reviewDay)}
              onClick={() => {
                void save('reviewDay', Number(day.value));
                close();
              }}
            >
              {day.label}
            </button>
          ))}
        </BottomSheet>
      )}
      {open === 'sync' && (
        <BottomSheet label="Sync" title="Sync" onClose={close}>
          <div className={styles.sheetBody}>
            <SyncPanel />
          </div>
        </BottomSheet>
      )}
      {/* The fields save as they are typed; Done only closes the sheet. */}
      {field && (
        <Sheet title={TITLES[field]} onClose={close} onSave={close} saveLabel="Done" guard={false}>
          {(field === 'reminderTime' || field === 'reviewTime') && (
            <TimeSetting label={TITLES[field]} settingKey={field} initial={settings[field]} save={save} />
          )}
          {field === 'leadDays' && <LeadDaysField initial={settings.leadDays} save={(value) => save('leadDays', value)} />}
          {field === 'target' && (
            <TargetField initial={settings.weeklyTargetHours} save={(value) => save('weeklyTargetHours', value)} />
          )}
        </Sheet>
      )}
    </div>
  );
}

/** Development builds only. */
function ExampleDataRow() {
  const { busy, load } = useExampleData();
  return (
    <SettingGroup title="Example data">
      <SettingRow
        label="Load example data"
        description="Example goals, projects, tasks and habits"
        disabled={busy}
        onClick={() => void load()}
      />
    </SettingGroup>
  );
}
