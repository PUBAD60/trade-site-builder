import type { Step } from '../../../core/lib/config.ts';
import { rooms } from './rooms.ts';
const later = ['week', 'flexible'];
export const quoteSteps: Step[] = [
  { id: 'pest', question: 'What are you seeing?', hint: 'A best guess is fine.', type: 'choice', options: [
    { value: 'ants', label: 'Ants' }, { value: 'roaches', label: 'Roaches' }, { value: 'rodents', label: 'Mice or rats' },
    { value: 'termites', label: 'Termites or winged insects' }, { value: 'bedbugs', label: 'Bed bugs or bites' }, { value: 'stinging', label: 'Wasps or bees' },
    { value: 'yard', label: 'Mosquitoes' }, { value: 'fleas', label: 'Fleas' }, { value: 'spiders', label: 'Spiders' }, { value: 'wildlife', label: 'Bats, squirrels, raccoons' }, { value: 'notsure', label: 'Not sure' },
  ] },
  { id: 'bed_rooms', question: 'How many rooms have bites or bugs?', type: 'choice', showIf: { pest: ['bedbugs'] }, options: [{ value: '1', label: 'One' }, { value: '2-3', label: 'Two or three' }, { value: '4+', label: 'Four or more' }, { value: 'unknown', label: 'Not sure' }] },
  { id: 'termite_why', question: 'What made you think of termites?', type: 'choice', showIf: { pest: ['termites'] }, options: [{ value: 'wings', label: 'Wings or flying insects' }, { value: 'tubes', label: 'Mud tubes on a wall' }, { value: 'wood', label: 'Hollow or damaged wood' }, { value: 'sale', label: 'I need a report for a home sale' }] },
  { id: 'rodent_hole', question: 'Have you found where they get in?', type: 'choice', showIf: { pest: ['rodents'] }, options: [{ value: 'yes', label: 'Yes, I think so' }, { value: 'no', label: 'I looked and cannot find it' }, { value: 'not-looked', label: 'I have not looked' }] },
  { id: 'sting', question: 'Has anyone been stung?', type: 'choice', showIf: { pest: ['stinging'] }, options: [
    { value: 'no', label: 'No' }, { value: 'fine', label: 'Yes, and they are fine' },
    { value: 'emergency', label: 'Yes, with trouble breathing, a swollen face or throat, or dizziness', stop: { title: 'Call 911 now.', body: 'These can be signs of a severe allergic reaction. If they carry an epinephrine injector, use it. The nest can wait.', call: { label: 'Call 911', tel: '911' } } },
  ] },
  { id: 'animal', question: 'Which animal?', type: 'choice', showIf: { pest: ['wildlife'] }, options: [
    { value: 'squirrel', label: 'Squirrels' }, { value: 'raccoon', label: 'Raccoon or opossum' }, { value: 'bat-attic', label: 'Bats in the attic or roof', hint: 'None in the living space' },
    { value: 'bat', label: 'A bat inside a room', stop: { title: 'Do not touch the bat or let it out.', body: 'Get people and pets out of the room and shut the door. Then call your county health department. They may need to test the bat for rabies. If anyone was bitten or scratched, or woke up with a bat in the room, wash any wound with soap and water and get medical help right away. Do the same if it was near a child or anyone who cannot tell you what happened.' } },
    { value: 'other', label: 'Something else' },
  ] },
  { id: 'where', question: 'Where have you seen it?', hint: 'Pick all that apply.', type: 'multi', options: rooms.map((r) => ({ value: r.id, label: r.name })) },
  { id: 'when', question: 'How soon do you need us?', type: 'choice', options: [{ value: 'today', label: 'Today if possible', hint: 'We will skip to the essentials' }, { value: 'week', label: 'This week' }, { value: 'flexible', label: 'I am flexible' }] },
  { id: 'property', question: 'What kind of place is it?', type: 'choice', showIf: { when: later }, options: [{ value: 'house', label: 'House' }, { value: 'townhouse', label: 'Townhouse' }, { value: 'apartment', label: 'Apartment or condo' }, { value: 'business', label: 'Business' }] },
  { id: 'visit', question: 'One visit or regular visits?', type: 'choice', showIf: { when: later, pest: ['ants', 'roaches', 'spiders', 'yard', 'notsure'] }, options: [{ value: 'once', label: 'One visit' }, { value: 'quarterly', label: 'Quarterly plan' }, { value: 'bimonthly', label: 'Every other month' }, { value: 'monthly', label: 'Monthly plan' }, { value: 'advise', label: 'Tell me what I need' }] },
  { id: 'size', question: 'How big is the home?', hint: 'A rough guess is fine. Plan prices depend on it.', type: 'choice', showIf: { when: later, pest: ['ants', 'roaches', 'spiders', 'yard', 'fleas', 'stinging', 'notsure'] }, options: [{ value: 's', label: 'Up to 2,000 sq ft' }, { value: 'm', label: '2,000 to 3,000 sq ft' }, { value: 'l', label: 'Over 3,000 sq ft' }, { value: 'unknown', label: 'Not sure' }] },
  { id: 'household', question: 'Who lives there?', hint: 'It changes how we treat and what we ask you to do first.', type: 'multi', optional: true, showIf: { when: later }, options: [{ value: 'dogs-cats', label: 'Dogs or cats' }, { value: 'fish-birds', label: 'Fish, birds or reptiles' }, { value: 'baby', label: 'Baby or toddler' }, { value: 'health', label: 'Someone expecting, or with asthma or allergies' }] },
  { id: 'photo', question: 'Got a photo?', hint: 'Up to three. Do not get close or pick anything up.', type: 'photo', optional: true, showIf: { when: later } },
  { id: 'notes', question: 'Anything else we should know?', hint: 'Gate codes, how long it has been going on, what you have tried.', type: 'longtext', optional: true },
  { id: 'zip', question: 'What is the ZIP code?', type: 'zip' },
  { id: 'contact', question: 'Who should we call?', type: 'contact' },
];
