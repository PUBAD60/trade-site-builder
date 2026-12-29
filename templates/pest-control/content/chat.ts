import type { ChatConfig } from '../../../core/lib/chat.ts';

/** What the chat can answer. Facts live in site.config.ts: use faq to reuse an answer, and {phone} {city} {brand} {emergency} for details. */
export const chat: ChatConfig = {
  step: 'pest',
  quick: ['What does a visit cost?', 'When is it safe for kids and pets?'],
  urgent: [
    { words: ['breathing', 'breathe', 'cant breathe', 'swollen face', 'swollen throat', 'throat+swell*', 'face+swell*', 'allergic', 'anaphyla*', 'stung+dizzy', 'stung+faint*', 'many stings', 'stung+many times'], answer: 'Call 911 now. Trouble breathing, a swollen face or throat, dizziness or many stings at once can be a severe allergic reaction. If they carry an epinephrine injector, use it. The nest can wait.', business: false },
    { words: ['swallow*', 'poisoned', 'poisoning', 'ate+poison', 'ate+bait', 'ate+pellets', 'sprayed+eyes', 'breathed in'], answer: 'If someone has collapsed or cannot breathe, call 911. Otherwise call Poison Control. It is free and open day and night. Have the product label with you. For a pet, call your vet or the nearest animal emergency clinic.', phone: { label: 'Poison Control 1-800-222-1222', tel: '+18002221222' }, business: false },
    { words: ['bat+room', 'bat+bedroom', 'bat+house', 'bat+inside', 'bat+bit', 'bat+bite', 'bat+scratch*'], answer: 'Do not touch the bat or let it out. Get people and pets out of the room and shut the door. Then call your county health department, because it may need to be tested for rabies. If anyone was bitten or scratched, or woke up with a bat in the room, wash any wound with soap and water and get medical help right away.', call911: false, business: false, link: { label: 'What to do about a bat', href: '/urgent/' } },
  ],
  topics: [
    { words: ['cost', 'price', 'how much', 'visit+cost'], faq: 'How much does pest control cost', link: { label: 'See the plans', href: '/plans/' } },
    { words: ['contract', 'cancel', 'commitment'], faq: 'Do I have to sign a contract' },
    { words: ['one treatment', 'plan', 'one time', 'quarterly', 'monthly', 'regular'], faq: 'Is one treatment enough', link: { label: 'See the plans', href: '/plans/' } },
    { words: ['kids', 'children', 'pet', 'dog', 'cat', 'safe', 'baby'], faq: 'When can children and pets' },
    { words: ['prepare', 'prep', 'before you come', 'get ready'], faq: 'How do I prepare', link: { label: 'How to prepare', href: '/prepare/' } },
    { words: ['come back', 'came back', 'guarantee', 'between visits', 'warranty', 'still seeing'], faq: 'What if they come back', link: { label: 'Our guarantee', href: '/guarantee/' } },
    { words: ['termite', 'swarm*', 'flying ant', 'mud tube', 'winged'], faq: 'How do I know if it is termites', job: 'termites', link: { label: 'About termites', href: '/pests/termites/' } },
    { words: ['termite report', 'home sale', 'closing', 'wdo', 'real estate'], faq: 'Do you give termite reports', job: 'termites' },
    { words: ['scratching', 'noise+wall', 'noise+attic', 'in my walls'], faq: 'What is scratching in my walls', link: { label: 'Use the house check', href: '/find/' } },
    { words: ['mouse', 'mice', 'rat', 'rodent'], answer: 'We trap what is inside, then shut the ways in. If a rat is in the room now, shut the door and do not corner it.', job: 'rodents', link: { label: 'About mice and rats', href: '/pests/mice-and-rats/' } },
    { words: ['bed bug', 'bedbug', 'mattress', 'bites+bed'], faq: 'Can you treat bed bugs', job: 'bedbugs', link: { label: 'About bed bugs', href: '/pests/bed-bugs/' } },
    { words: ['wasp', 'bee', 'bees', 'hornet', 'nest', 'sting', 'stung', 'yellow jacket'], answer: 'Keep everyone away from the flight path. Do not block the hole, hose it, or drill a humming wall. If anyone who was stung has trouble breathing, a swollen face or throat, or dizziness, call 911.', job: 'stinging', link: { label: 'What to do first', href: '/urgent/' } },
    { words: ['ant', 'ants', 'fire ant'], answer: 'We treat ants on a visit or as part of a plan. For fire ants where children play, mark the mounds and keep off the grass until we have treated it.', job: 'ants', link: { label: 'About ants', href: '/pests/ants/' } },
    { words: ['roach', 'roaches', 'cockroach', 'palmetto'], answer: 'We treat roaches on a visit or as part of a plan. The page below shows the signs to look for.', job: 'roaches', link: { label: 'About roaches', href: '/pests/cockroaches/' } },
    { words: ['mosquito*'], answer: 'We treat where mosquitoes rest and empty where they breed.', job: 'yard', link: { label: 'About mosquitoes', href: '/pests/mosquitoes/' } },
    { words: ['bat', 'bats', 'squirrel', 'raccoon', 'opossum', 'wildlife', 'attic+animal'], answer: 'We get them out alive, check for young, then close the hole. In Florida, bats may not be shut out of a building from April 16 to August 14.', job: 'wildlife', link: { label: 'About wildlife', href: '/services/wildlife-removal/' } },
  ],
};
