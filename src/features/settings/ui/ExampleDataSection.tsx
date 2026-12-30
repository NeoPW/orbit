import { Database } from 'lucide-react';
import { Button } from '../../../core/ui/components/Button.tsx';
import { Section } from '../../../core/ui/components/Section.tsx';
import { useExampleData } from './useExampleData.ts';

/** Development builds only: fills the database with example goals, projects, tasks and habits to try the app. */
export function ExampleDataSection() {
  const { busy, load } = useExampleData();

  return (
    <Section tile title="Example data">
      <p>Adds example goals, projects, tasks and habits (development builds only).</p>
      <div>
        <Button icon={<Database />} onClick={() => void load()} disabled={busy}>
          Load example data
        </Button>
      </div>
    </Section>
  );
}
