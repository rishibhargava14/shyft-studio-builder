import type { Draft } from '../checks/copy';
import type { Section } from '../pipeline/plan';
import type { Found } from '../seed/fixtures';

export type Intake = { kind: 'maps'; url: string } | { kind: 'photo'; sample: string } | { kind: 'voice'; text: string };

/** plan and judge join this interface in the stages that use them. */
export interface LLMProvider { extract(input: Intake): Promise<Found[]>; writeSection(section: Section, errors: string[]): Promise<Draft> }
