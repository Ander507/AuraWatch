// hand-curated landing pages: no api calls, everything renders from this file.
// only add titles whose year is certain. a wrong year is worse than a missing pick.

export type LandingKind = 'like' | 'vibe';

export type LikeMedium = 'Movies' | 'Shows' | 'Anime' | 'Games';

export type PickFormat = 'Movie' | 'TV series' | 'Anime film' | 'Anime series' | 'Game';

export type LandingPick = {
	title: string;
	year: number;
	format: PickFormat;
	why: string;
};

export type LandingFaq = { q: string; a: string };

// only params the home page actually reads (see parseVibeSearchParams in vibeUrl.ts)
export type LandingAppQuery = Partial<
	Record<'types' | 'vibe' | 'likes' | 'genres' | 'exclude' | 'runtime' | 'seasons' | 'maturity', string>
>;

export type LandingPage = {
	slug: string;
	kind: LandingKind;
	// like pages only: which bucket it sits in on /explore, and what it is "like"
	medium?: LikeMedium;
	source?: { title: string; year: number };
	h1: string;
	metaTitle: string;
	metaDescription: string;
	intro: string;
	picks: LandingPick[];
	faq: LandingFaq[];
	appQuery: LandingAppQuery;
};

const pick = (title: string, year: number, format: PickFormat, why: string): LandingPick => ({
	title,
	year,
	format,
	why
});

const LIKE_PAGES: LandingPage[] = [
	{
		slug: 'movies-like-inception',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'Inception', year: 2010 },
		h1: 'Movies like Inception',
		metaTitle: 'Movies Like Inception: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like Inception, from dream-heist thrillers to time-twisting puzzles, each with one line on what it shares with Nolan’s 2010 film.',
		intro:
			'Inception is a heist movie where the vault is someone’s head, and the rules, the crew and the ticking clock exist to keep you following a plot that keeps folding in on itself. The films below each keep one of those ingredients: the nested structure, the unreliable reality, or the sheer ambition. They run roughly from closest match to furthest.',
		picks: [
			pick('The Prestige', 2006, 'Movie', 'Same director and the same structural trick: a story built on misdirection that pays off on a second watch, once you know how the magic works.'),
			pick('Shutter Island', 2010, 'Movie', 'Released the same year, it keeps making you doubt what the lead is actually perceiving, with a final reveal that recolors everything before it.'),
			pick('The Matrix', 1999, 'Movie', 'Reality is a layer you can be pulled out of, and the action bends physics the way Inception’s rotating-hallway fight does.'),
			pick('Memento', 2000, 'Movie', 'Nolan’s earlier puzzle box: the structure is the gimmick, running the story backward so you assemble it alongside the lead.'),
			pick('Paprika', 2006, 'Anime film', 'The nearest match on premise: a device that lets therapists enter patients’ dreams, with dream logic that slides from scene to scene.'),
			pick('Source Code', 2011, 'Movie', 'A tight sci-fi thriller about replaying the same short window of time to solve a problem before the clock runs out.'),
			pick('Tenet', 2020, 'Movie', 'Nolan again, staging its action around a physical rule (time running backward) that you have to learn as you go.'),
			pick('Eternal Sunshine of the Spotless Mind', 2004, 'Movie', 'A love story that plays out inside a mind as memories are erased, with the same dreamlike, sliding scene changes.')
		],
		faq: [
			{
				q: 'What is the closest movie to Inception?',
				a: 'Paprika is the closest on premise, a 2006 anime film about entering other people’s dreams. The Prestige and Memento are the closest in feel, since they come from the same director and use the same puzzle-box structure.'
			},
			{
				q: 'Which of these are easiest to follow?',
				a: 'Source Code and Shutter Island move in a straight line and explain themselves along the way. Memento and Tenet ask for the most attention, so save them for a night when you can give it.'
			}
		],
		appQuery: { types: 'movie', likes: 'Inception' }
	},
	{
		slug: 'movies-like-interstellar',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'Interstellar', year: 2014 },
		h1: 'Movies like Interstellar',
		metaTitle: 'Movies Like Interstellar: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like Interstellar, from first-contact dramas to grounded space survival, each with one line on what it shares with Nolan’s space epic.',
		intro:
			'Interstellar pairs hard-science spectacle with a very human ache: a father who has to leave his kids to save them. The films below cover both halves, some chasing the awe of deep space, others the quieter feeling of people separated by distances that are hard to measure.',
		picks: [
			pick('Arrival', 2016, 'Movie', 'A first-contact story where time works differently, building to an emotional reveal about family rather than a battle.'),
			pick('Gravity', 2013, 'Movie', 'Pure survival in orbit, shot so that the silence and scale of space press in on you the whole way.'),
			pick('The Martian', 2015, 'Movie', 'Space as a problem set: a stranded astronaut science-hacks his way home, with the same respect for the physics and a lighter touch.'),
			pick('Contact', 1997, 'Movie', 'A scientist’s search for a signal from space, mixing rigorous science, personal loss and a leap of faith.'),
			pick('Sunshine', 2007, 'Movie', 'A crew flies toward the sun on a last-chance mission, with the same awe and dread at the scale of what they’re attempting.'),
			pick('2001: A Space Odyssey', 1968, 'Movie', 'The film whose visual language Interstellar leans on, with long wordless stretches and a final act that goes somewhere abstract.'),
			pick('Ad Astra', 2019, 'Movie', 'A son travels to the edge of the solar system to find his father, putting the emotional core of Interstellar front and center.'),
			pick('First Man', 2018, 'Movie', 'A grounded, claustrophobic look at early spaceflight where the cost to the family at home matters as much as the mission.')
		],
		faq: [
			{
				q: 'Is Interstellar scientifically accurate?',
				a: 'It leans on real physics more than most blockbusters: physicist Kip Thorne consulted on the film, and its black hole imagery was built from his equations. The Martian and First Man also put real effort into the details.'
			},
			{
				q: 'Which of these has the same emotional punch?',
				a: 'Arrival and Ad Astra, because both are built around a parent-child bond stretched across distance, which is the same engine that drives Interstellar’s last hour.'
			}
		],
		appQuery: { types: 'movie', likes: 'Interstellar' }
	},
	{
		slug: 'movies-like-parasite',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'Parasite', year: 2019 },
		h1: 'Movies like Parasite',
		metaTitle: 'Movies Like Parasite: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like Parasite: sharp class satire, genre-swerving thrillers and Korean cinema at its best, each with a line on what it shares.',
		intro:
			'Parasite is a class satire that turns into a thriller halfway through, and the shift in tone is the point. These picks share its venom about money and status, or its habit of changing genre mid-film. Two are by Bong Joon-ho himself, and a few more come from the same South Korean thriller tradition.',
		picks: [
			pick('Snowpiercer', 2013, 'Movie', 'Bong Joon-ho’s other class allegory, set on a train where every carriage is a rung on the social ladder.'),
			pick('Burning', 2018, 'Movie', 'A slow-building South Korean thriller about class resentment, where a simple love triangle tilts into dread.'),
			pick('Shoplifters', 2018, 'Movie', 'The Palme d’Or winner the year before Parasite, about a poor family living by its wits; warmer in tone but just as sharp about what poverty costs.'),
			pick('Knives Out', 2019, 'Movie', 'Same year, same appetite for puncturing a rich family’s pretensions, wrapped in a murder mystery.'),
			pick('Triangle of Sadness', 2022, 'Movie', 'Satire that goes after wealth and status with escalating, uncomfortable set pieces; another Palme d’Or winner.'),
			pick('Get Out', 2017, 'Movie', 'Social critique delivered as a thriller, where the horror is whatever the polite people won’t say out loud.'),
			pick('The Handmaiden', 2016, 'Movie', 'A con story about class and desire whose twists reframe what you’ve already watched, from a director known for exactly that.'),
			pick('Memories of Murder', 2003, 'Movie', 'Bong’s serial-killer film, funny and bleak at once, with the same ability to swerve between tones without losing its grip.')
		],
		faq: [
			{
				q: 'Do I have to read subtitles to watch these?',
				a: 'For four of them, yes: Burning, The Handmaiden and Memories of Murder are Korean-language and Shoplifters is Japanese. Knives Out, Triangle of Sadness and Get Out are in English, and Snowpiercer is mostly English.'
			},
			{
				q: 'What did Parasite win?',
				a: 'The Palme d’Or at Cannes in 2019 and Best Picture at the 2020 Oscars, the first non-English-language film to win that award.'
			}
		],
		appQuery: { types: 'movie', likes: 'Parasite' }
	},
	{
		slug: 'movies-like-john-wick',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'John Wick', year: 2014 },
		h1: 'Movies like John Wick',
		metaTitle: 'Movies Like John Wick: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like John Wick, with clean stunt-driven action, hit-man mythology and revenge plots, each with a line on what it shares.',
		intro:
			'John Wick runs on a simple promise: readable, well-staged action performed by people who can actually do it, inside a world of absurd assassin etiquette. These picks keep the choreography, the grit, or the one-man revenge plot, and a few were made by the same stunt-world crowd.',
		picks: [
			pick('The Raid', 2011, 'Movie', 'A single apartment tower as one long gauntlet, with brutally inventive hand-to-hand choreography.'),
			pick('Nobody', 2021, 'Movie', 'Written by John Wick’s creator, Derek Kolstad: a mild-mannered dad with a very particular past.'),
			pick('Atomic Blonde', 2017, 'Movie', 'Directed by David Leitch, who co-directed the first John Wick; a neon Cold War spy film with a long, punishing stairwell fight.'),
			pick('Extraction', 2020, 'Movie', 'Directed by stunt veteran Sam Hargrave, with a rescue mission built around a lengthy, seemingly unbroken chase.'),
			pick('Mad Max: Fury Road', 2015, 'Movie', 'Action built on real vehicles and real stunt work, with almost no downtime between set pieces.'),
			pick('Man on Fire', 2004, 'Movie', 'A hardened bodyguard avenges the child he failed to protect: grief turned into a one-man campaign.'),
			pick('Kill Bill: Vol. 1', 2003, 'Movie', 'Stylized revenge with a mythology of assassins, strict codes and beautifully staged fights.'),
			pick('Bullet Train', 2022, 'Movie', 'Also directed by Leitch, a funnier ensemble of assassins who all happen to be on the same train.')
		],
		faq: [
			{
				q: 'Which of these is closest to John Wick?',
				a: 'Nobody, because it shares the writer and the same everyman-with-a-past setup, and The Raid for sheer fight choreography.'
			},
			{
				q: 'Who made John Wick?',
				a: 'Chad Stahelski and David Leitch, both former stunt performers, made the 2014 original. Stahelski went on to direct the sequels, and Leitch moved on to films like Atomic Blonde and Bullet Train.'
			}
		],
		appQuery: { types: 'movie', likes: 'John Wick' }
	},
	{
		slug: 'movies-like-gone-girl',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'Gone Girl', year: 2014 },
		h1: 'Movies like Gone Girl',
		metaTitle: 'Movies Like Gone Girl: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like Gone Girl: cold, twisty thrillers about people performing for each other, with a line on what each shares with Fincher’s film.',
		intro:
			'Gone Girl’s trick is the swerve: it starts as a missing-persons case and becomes a study of two people performing a marriage for an audience. These picks share that sour, clever, who-do-you-believe quality, including several from David Fincher, who directed it.',
		picks: [
			pick('Se7en', 1995, 'Movie', 'Fincher’s grim detective story, as meticulously built and as bleak, with an ending that stays with you.'),
			pick('Zodiac', 2007, 'Movie', 'Fincher at his most patient: an investigation that consumes everyone around it, told with the same cool precision.'),
			pick('The Girl with the Dragon Tattoo', 2011, 'Movie', 'Fincher again, a cold procedural mystery with a damaged lead and secrets hidden inside a family.'),
			pick('Prisoners', 2013, 'Movie', 'A missing-child case that pushes ordinary people to moral extremes, with the same slow-tightening pressure.'),
			pick('Side Effects', 2013, 'Movie', 'A thriller that keeps changing what kind of film you’re watching, right down to its last twist.'),
			pick('Notes on a Scandal', 2006, 'Movie', 'Two women, one escalating obsession, and a manipulator you can’t stop watching.'),
			pick('The Invisible Guest', 2016, 'Movie', 'A Spanish thriller built around a suspect telling his story, with the truth revealed in stages.'),
			pick('Basic Instinct', 1992, 'Movie', 'A cat-and-mouse thriller where the detective can never tell whether he’s being played.')
		],
		faq: [
			{
				q: 'Is Gone Girl based on a book?',
				a: 'Yes, Gillian Flynn’s 2012 novel. She also wrote the screenplay, which is part of why the film stays so close to the book’s twists.'
			},
			{
				q: 'Where should I start with David Fincher after Gone Girl?',
				a: 'Zodiac and Se7en. One is a patient, obsessive investigation and the other is a grim, tightly built thriller, and together they show the two sides of his style.'
			}
		],
		appQuery: { types: 'movie', likes: 'Gone Girl' }
	},
	{
		slug: 'movies-like-the-notebook',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'The Notebook', year: 2004 },
		h1: 'Movies like The Notebook',
		metaTitle: 'Movies Like The Notebook: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like The Notebook: big-hearted romances with long timelines and tearful finales, each with a line on what it shares.',
		intro:
			'The Notebook is a love story told at full emotional volume: an old-fashioned romance, a decades-long timeline, and a last act designed to wreck you. These picks share that sweep. Two come from the same author, Nicholas Sparks, and the rest share the appetite for big feelings and doomed or long-haul romance.',
		picks: [
			pick('A Walk to Remember', 2002, 'Movie', 'Also adapted from a Nicholas Sparks novel: a gentle teen romance that takes a heartbreaking turn.'),
			pick('Dear John', 2010, 'Movie', 'Another Sparks adaptation, about a love story strained by distance and time.'),
			pick('The Vow', 2012, 'Movie', 'A marriage tested by memory loss, asking the same question as The Notebook’s last act: can love survive forgetting?'),
			pick('Me Before You', 2016, 'Movie', 'A warm romance that knowingly heads toward a painful ending.'),
			pick('Titanic', 1997, 'Movie', 'The template for the sweeping, doomed romance across class lines, framed by an old woman remembering.'),
			pick('Atonement', 2007, 'Movie', 'A wartime love torn apart, with a framing device that recasts the whole story by the end.'),
			pick('Pride & Prejudice', 2005, 'Movie', 'The romance-first period option: longing glances, rain, and a proposal that’s worth the wait.'),
			pick('About Time', 2013, 'Movie', 'A gentler love story that earns its tears through everyday moments stretched across a lifetime.')
		],
		faq: [
			{
				q: 'Which of these will make me cry?',
				a: 'Titanic, Atonement and Me Before You are the heaviest. About Time is the gentlest cry on the list.'
			},
			{
				q: 'Are there movies like The Notebook that aren’t tragic?',
				a: 'Pride & Prejudice (2005) is the most straightforwardly hopeful. About Time is bittersweet, but it ends warm.'
			}
		],
		appQuery: { types: 'movie', likes: 'The Notebook' }
	},
	{
		slug: 'movies-like-knives-out',
		kind: 'like',
		medium: 'Movies',
		source: { title: 'Knives Out', year: 2019 },
		h1: 'Movies like Knives Out',
		metaTitle: 'Movies Like Knives Out: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies like Knives Out: twisty whodunits and eat-the-rich mysteries, each with a line on what it shares with Rian Johnson’s film.',
		intro:
			'Knives Out takes the old country-house whodunit and aims it at a rich family, with a detective who is as fun to watch as the culprit. These picks share one or both halves: the closed circle of suspects and the pleasure of a mystery that is also a joke.',
		picks: [
			pick('Glass Onion', 2022, 'Movie', 'The direct follow-up, with detective Benoit Blanc dropped among a new set of rich suspects and a puzzle with its own twist.'),
			pick('Clue', 1985, 'Movie', 'A farcical whodunit in one mansion with a full cast of suspects, played completely for laughs.'),
			pick('Gosford Park', 2001, 'Movie', 'A murder mystery in an English manor from Robert Altman, looking at class from both upstairs and downstairs.'),
			pick('Murder on the Orient Express', 1974, 'Movie', 'The classic Agatha Christie setup: an all-star cast of suspects and a detective who gathers them in one room.'),
			pick('The Menu', 2022, 'Movie', 'A darker, nastier take on the dinner party, where the rich guests are about to be taught a lesson.'),
			pick('Ready or Not', 2019, 'Movie', 'A rich-family satire with a body count and a darkly comic sense of who deserves what.'),
			pick('See How They Run', 2022, 'Movie', 'A playful 1950s theater murder mystery that’s very aware of how whodunits work.'),
			pick('Murder by Death', 1976, 'Movie', 'A spoof of the great fictional detectives, all invited to the same mansion for dinner.')
		],
		faq: [
			{
				q: 'Is Knives Out based on an Agatha Christie book?',
				a: 'No. It’s an original screenplay by Rian Johnson, though it plays openly with the conventions of Christie-style whodunits.'
			},
			{
				q: 'What should I watch right after Knives Out?',
				a: 'Glass Onion, the follow-up with the same detective. After that, Clue for a looser, sillier take on the genre.'
			}
		],
		appQuery: { types: 'movie', likes: 'Knives Out' }
	},
	{
		slug: 'shows-like-breaking-bad',
		kind: 'like',
		medium: 'Shows',
		source: { title: 'Breaking Bad', year: 2008 },
		h1: 'Shows like Breaking Bad',
		metaTitle: 'Shows Like Breaking Bad: 8 Picks | AuraWatch',
		metaDescription:
			'Eight shows like Breaking Bad: crime dramas with moral descent and patient plotting, each with a line on what it shares.',
		intro:
			'Breaking Bad is about a decent man’s slow, justified-seeming slide into something monstrous, with a plot that tightens every episode. The shows below share the moral descent, the crime-world mechanics, or the patience to let consequences pile up. Start with Better Call Saul if you want the same universe.',
		picks: [
			pick('Better Call Saul', 2015, 'TV series', 'Same universe and creators, with a slower, more tragic study of how a person becomes their worst self.'),
			pick('Ozark', 2017, 'TV series', 'An ordinary family gets tangled in cartel money laundering, with the same mounting dread and escalating bad decisions.'),
			pick('The Sopranos', 1999, 'TV series', 'The blueprint for the modern TV antihero: a criminal who is also a person, with a very long tail of consequences.'),
			pick('The Wire', 2002, 'TV series', 'Crime as a system rather than a person: patient, novelistic, and ruthless about consequences.'),
			pick('Fargo', 2014, 'TV series', 'Every season is a new crime story where ordinary people make one bad decision and the lies keep stacking.'),
			pick('Dexter', 2006, 'TV series', 'A likable man with a secret, and a talent for justifying it to himself, much like Walter White.'),
			pick('Narcos', 2015, 'TV series', 'A dramatized look at the Colombian drug trade, with real stakes and escalating violence.'),
			pick('Justified', 2010, 'TV series', 'A crime drama with razor-sharp dialogue and a Kentucky underworld full of memorable villains.')
		],
		faq: [
			{
				q: 'Do I need to watch Breaking Bad before Better Call Saul?',
				a: 'Watch Breaking Bad first. Better Call Saul stands on its own, but its payoffs land best if you already know where its characters end up.'
			},
			{
				q: 'Which of these is closest in tone?',
				a: 'Ozark for the family-gets-pulled-into-crime plot, and Better Call Saul for the same level of craft and patience.'
			}
		],
		appQuery: { types: 'series', likes: 'Breaking Bad' }
	},
	{
		slug: 'shows-like-stranger-things',
		kind: 'like',
		medium: 'Shows',
		source: { title: 'Stranger Things', year: 2016 },
		h1: 'Shows like Stranger Things',
		metaTitle: 'Shows Like Stranger Things: 8 Picks | AuraWatch',
		metaDescription:
			'Eight shows like Stranger Things: small-town mysteries, kid ensembles and creeping supernatural threats, each with a line on what it shares.',
		intro:
			'Stranger Things mixes a small-town mystery, a gang of kids and a supernatural threat under ordinary streets. These shows borrow one of those pieces: the creeping mystery, the found-family ensemble, or the sense that something is wrong with the place everyone calls home.',
		picks: [
			pick('Dark', 2017, 'TV series', 'A German series with missing children, a small town and a cave full of secrets, plus a far denser, more cerebral mystery.'),
			pick('Twin Peaks', 1990, 'TV series', 'The original small town with something deeply wrong underneath, strange, funny and unsettling in equal measure.'),
			pick('Fringe', 2008, 'TV series', 'Weekly oddities and a government-lab mystery that slowly builds into a bigger story about parallel worlds.'),
			pick('The OA', 2016, 'TV series', 'A missing woman returns with a story no one believes, mixing the sincere and the eerie.'),
			pick('Locke & Key', 2020, 'TV series', 'Siblings find magical keys in an old house, mixing family drama with supernatural stakes.'),
			pick('Gravity Falls', 2012, 'TV series', 'An animated mystery in a strange small town, full of ciphers, secrets and a hint of nostalgia.'),
			pick('Lost', 2004, 'TV series', 'The original mystery-box series: a strange place, a big ensemble, and a steady supply of questions.'),
			pick('From', 2022, 'TV series', 'A town no one can leave, where nightfall brings something terrible; ensemble horror with slow-reveal lore.')
		],
		faq: [
			{
				q: 'Which of these is most similar to Stranger Things?',
				a: 'Dark for the missing-kids mystery and cave, Locke & Key for the family-and-kids supernatural angle, and From for a small-town horror setup.'
			},
			{
				q: 'Are any of these good for younger viewers?',
				a: 'Gravity Falls is the safest pick for kids. Locke & Key and Dark are much more intense and better suited to teens and adults.'
			}
		],
		appQuery: { types: 'series', likes: 'Stranger Things' }
	},
	{
		slug: 'shows-like-succession',
		kind: 'like',
		medium: 'Shows',
		source: { title: 'Succession', year: 2018 },
		h1: 'Shows like Succession',
		metaTitle: 'Shows Like Succession: 8 Picks | AuraWatch',
		metaDescription:
			'Eight shows like Succession: sharp dramas and comedies about money, power and ugly family dynamics, each with a line on what it shares.',
		intro:
			'Succession is a drama that behaves like a comedy: awful people at the top of a family empire, trading insults so inventive you forget how bleak it is. The shows below share the money-and-power plotting or the dialogue, and a few are actual comedies in the same bloodline.',
		picks: [
			pick('Billions', 2016, 'TV series', 'Hedge-fund rivals in a battle of money and egos, with the same love of aggressive banter.'),
			pick('Industry', 2020, 'TV series', 'Young bankers in a London firm, ruthless and compromised, with a finance world portrayed in real detail.'),
			pick('Veep', 2012, 'TV series', 'Political comedy built on inventive insults and incompetence, the sensibility closest to Succession’s.'),
			pick('The Thick of It', 2005, 'TV series', 'A British political satire with a talent for vicious, inventive dialogue, in the same lineage as Succession’s writing.'),
			pick('Mad Men', 2007, 'TV series', 'A prestige drama about powerful people who are very bad at being people, set inside an ad agency.'),
			pick('The White Lotus', 2021, 'TV series', 'Rich people behaving badly at a resort, with sharp satire and a murder-mystery hook.'),
			pick('Arrested Development', 2003, 'TV series', 'A wealthy family falling apart, played for laughs, with the same mix of entitlement and incompetence.'),
			pick('House of Cards', 2013, 'TV series', 'A ruthless power-grab drama with a more theatrical style and the same appetite for scheming.')
		],
		faq: [
			{
				q: 'What is the closest show to Succession?',
				a: 'Billions for the money-and-power plot, and Veep or The Thick of It for the way the characters talk to each other.'
			},
			{
				q: 'Is Succession a comedy or a drama?',
				a: 'Both, which is why the list mixes the two: it’s structured like a drama but uses a satirist’s dialogue, so comedies like Veep and The Thick of It fit alongside the dramas.'
			}
		],
		appQuery: { types: 'series', likes: 'Succession' }
	},
	{
		slug: 'shows-like-the-office',
		kind: 'like',
		medium: 'Shows',
		source: { title: 'The Office', year: 2005 },
		h1: 'Shows like The Office',
		metaTitle: 'Shows Like The Office: 8 Picks | AuraWatch',
		metaDescription:
			'Eight shows like The Office: mockumentaries and workplace comedies full of awkward warmth, each with a line on what it shares.',
		intro:
			'The Office works because it’s a workplace sitcom with an actual heart: awkward people stuck together, slowly becoming each other’s family. The shows below keep that mix, whether through the mockumentary camera, the office setting or the same deadpan comic rhythm.',
		picks: [
			pick('Parks and Recreation', 2009, 'TV series', 'Same mockumentary format and some of the same creative team, with a warmer, more optimistic center.'),
			pick('Abbott Elementary', 2021, 'TV series', 'A mockumentary about a Philadelphia school, making workplace comedy out of earnest underdogs.'),
			pick('Superstore', 2015, 'TV series', 'A big-box store ensemble where relationships get built between the registers.'),
			pick('Brooklyn Nine-Nine', 2013, 'TV series', 'A workplace sitcom where the team matters more than the cases; goofy, warm and very rewatchable.'),
			pick('The Office', 2001, 'TV series', 'The British original: shorter, bleaker and built on the same kind of cringe.'),
			pick('What We Do in the Shadows', 2019, 'TV series', 'A mockumentary about vampire roommates, with talking-head asides and deadpan delivery.'),
			pick('30 Rock', 2006, 'TV series', 'A workplace comedy set at a TV show, with much faster jokes but the same love for an odd, loyal team.'),
			pick('Community', 2009, 'TV series', 'Misfits thrown together at a community college, with an ensemble that grows into a family.')
		],
		faq: [
			{
				q: 'Should I watch the UK version of The Office?',
				a: 'Yes. It runs for two series and a Christmas special, and shows where the American version started, with a much bleaker tone.'
			},
			{
				q: 'Is Parks and Recreation similar to The Office?',
				a: 'It shares the mockumentary format and part of the creative team, but its tone is more optimistic, with characters who actually believe in what they do.'
			}
		],
		appQuery: { types: 'series', likes: 'The Office' }
	},
	{
		slug: 'shows-like-game-of-thrones',
		kind: 'like',
		medium: 'Shows',
		source: { title: 'Game of Thrones', year: 2011 },
		h1: 'Shows like Game of Thrones',
		metaTitle: 'Shows Like Game of Thrones: 8 Picks | AuraWatch',
		metaDescription:
			'Eight shows like Game of Thrones: political epics, fantasy worlds and ruthless family feuds, each with a line on what it shares.',
		intro:
			'Game of Thrones is a political thriller that happens to have dragons: dozens of factions, every alliance temporary, and nobody safe. The shows below keep the court intrigue, the war or the world-building, and a couple drop the fantasy entirely and keep only the scheming.',
		picks: [
			pick('House of the Dragon', 2022, 'TV series', 'Same world, set generations earlier, centered on a family war for the throne.'),
			pick('The Witcher', 2019, 'TV series', 'A monster hunter in a grim fantasy continent of politics, magic and moral gray areas.'),
			pick('Vikings', 2013, 'TV series', 'A historical epic of raids, ambition and shifting alliances.'),
			pick('The Last Kingdom', 2015, 'TV series', 'Anglo-Saxon England at war, with a hero caught between two peoples and a lot of politics.'),
			pick('Rome', 2005, 'TV series', 'Political intrigue, family feuds and ambition on a grand scale, with a budget to match.'),
			pick('Shōgun', 2024, 'TV series', 'Factional court politics and shifting loyalties in feudal Japan, plotted as tightly as anything on this list.'),
			pick('Spartacus', 2010, 'TV series', 'Bloody, stylized and soap-operatic, with scheming and betrayal among the powerful.'),
			pick('The Wheel of Time', 2021, 'TV series', 'A big fantasy quest with a deep magic system and a large cast spread across the map.')
		],
		faq: [
			{
				q: 'Are there shows with the same politics but no fantasy?',
				a: 'Rome and Shōgun are both political dramas with no fantasy elements, and both are built around ambition and shifting alliances.'
			},
			{
				q: 'Where should I start if I only want one?',
				a: 'House of the Dragon if you want more of Westeros, The Last Kingdom for a grounded version of the same war-and-politics mix.'
			}
		],
		appQuery: { types: 'series', likes: 'Game of Thrones' }
	},
	{
		slug: 'anime-like-attack-on-titan',
		kind: 'like',
		medium: 'Anime',
		source: { title: 'Attack on Titan', year: 2013 },
		h1: 'Anime like Attack on Titan',
		metaTitle: 'Anime Like Attack on Titan: 8 Picks | AuraWatch',
		metaDescription:
			'Eight anime like Attack on Titan: dark, high-stakes stories with relentless plots and big twists, each with a line on what it shares.',
		intro:
			'Attack on Titan hooks you with a terrifying premise, humanity walled in against giants, and keeps escalating with twists that rewrite what you thought the story was about. These picks share the grim stakes, the high body count or the relentless plot machinery. Most are much darker than the average anime, so expect heavy content.',
		picks: [
			pick('Fullmetal Alchemist: Brotherhood', 2009, 'Anime series', 'A tightly plotted epic with a world full of secrets, big set-piece fights, and a plot that pays off everything it sets up.'),
			pick('Vinland Saga', 2019, 'Anime series', 'A Viking-era saga about the cost of war, with brutal action and a slow-burn character arc.'),
			pick('Parasyte: The Maxim', 2014, 'Anime series', 'Humans against creatures who look just like them: body horror with real philosophical weight.'),
			pick('Code Geass', 2006, 'Anime series', 'Strategic cat-and-mouse with a charismatic lead and a plot twist nearly every episode.'),
			pick('Berserk', 1997, 'Anime series', 'Dark fantasy about a lone swordsman against monsters and fate, as bleak as anything on this list.'),
			pick('Made in Abyss', 2017, 'Anime series', 'Charming art hiding genuinely disturbing stakes as children descend into a deadly pit.'),
			pick('Claymore', 2007, 'Anime series', 'Female warriors hunting monsters who look like humans, with a grim, the-world-is-not-what-it-seems feel.'),
			pick('Tokyo Ghoul', 2014, 'Anime series', 'A young man caught between humans and man-eating ghouls, with an identity crisis that keeps spiraling.')
		],
		faq: [
			{
				q: 'Is Attack on Titan finished?',
				a: 'Yes. The anime wrapped up its final season in 2023, so you can watch the whole story from beginning to end.'
			},
			{
				q: 'Which of these is the most similar?',
				a: 'Fullmetal Alchemist: Brotherhood for story, Parasyte for the horror of the threat, and Vinland Saga for the human cost of war.'
			}
		],
		appQuery: { types: 'anime', likes: 'Attack on Titan' }
	},
	{
		slug: 'games-like-elden-ring',
		kind: 'like',
		medium: 'Games',
		source: { title: 'Elden Ring', year: 2022 },
		h1: 'Games like Elden Ring',
		metaTitle: 'Games Like Elden Ring: 8 Picks | AuraWatch',
		metaDescription:
			'Eight games like Elden Ring: punishing Souls-style combat and open worlds full of secrets, each with a line on what it shares.',
		intro:
			'Elden Ring took the punishing combat of FromSoftware’s Souls games and set it in a huge open world you can explore almost any way you like. The games below share one or both halves: tight, demanding combat where you learn by dying, or a world full of secrets that rewards curiosity.',
		picks: [
			pick('Dark Souls III', 2016, 'Game', 'The Souls formula refined: interconnected levels, hard bosses, and lore hidden in item descriptions.'),
			pick('Bloodborne', 2015, 'Game', 'Faster, more aggressive combat in a gothic horror city, from the same studio.'),
			pick('Sekiro: Shadows Die Twice', 2019, 'Game', 'FromSoftware’s sharper, parry-focused take, built around precision rather than character builds.'),
			pick('Lies of P', 2023, 'Game', 'A Souls-like retelling of Pinocchio with parry-heavy combat and gothic design.'),
			pick('Nioh 2', 2020, 'Game', 'Fast, deep combat with loot and builds; a harder Souls-like set in demon-haunted feudal Japan.'),
			pick('Hollow Knight', 2017, 'Game', 'Side-scrolling exploration with tough bosses, a lonely atmosphere and plenty of hidden areas.'),
			pick('The Legend of Zelda: Breath of the Wild', 2017, 'Game', 'The open-world companion piece: climb anything, go anywhere, and find secrets in the far corners.'),
			pick('The Witcher 3: Wild Hunt', 2015, 'Game', 'A huge, story-rich open world where monsters hit hard and preparation matters.')
		],
		faq: [
			{
				q: 'What should I play after Elden Ring?',
				a: 'Dark Souls III if you want more of the same combat, Sekiro if you want something tougher and more focused, Breath of the Wild if you want the exploration without the difficulty.'
			},
			{
				q: 'Are all of these as hard as Elden Ring?',
				a: 'No. Nioh 2 and Sekiro are as demanding or more so. The Witcher 3 and Breath of the Wild are much more forgiving, and are the better picks if what you liked was the open world.'
			}
		],
		appQuery: { types: 'games', likes: 'Elden Ring' }
	}
];

const VIBE_PAGES: LandingPage[] = [
	{
		slug: 'what-to-watch-when-sad',
		kind: 'vibe',
		h1: 'What to watch when you’re sad',
		metaTitle: 'What to Watch When You’re Sad: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies and shows for when you’re feeling low: kind, honest stories that take your feelings seriously and leave you a little lighter.',
		intro:
			'Sad doesn’t have one cure. Sometimes you want a story that lets you cry properly, and sometimes you want something kind that sits next to you. This list leans toward the second: films and shows that take your feelings seriously and still leave you a little lighter.',
		picks: [
			pick('Inside Out', 2015, 'Movie', 'A kids’ film about why sadness has a job to do, made without talking down to anyone.'),
			pick('Good Will Hunting', 1997, 'Movie', 'A funny, gruff drama about someone being patiently talked out of pushing everyone away.'),
			pick('Little Miss Sunshine', 2006, 'Movie', 'A dysfunctional-family road trip that finds comedy in a rough stretch and a kind ending.'),
			pick('Ted Lasso', 2020, 'TV series', 'A comedy about decency that treats kindness as a strength and still leaves room for hard feelings.'),
			pick('Past Lives', 2023, 'Movie', 'A quiet film about love, distance and what might have been, for when you want to feel something precise.'),
			pick('Coco', 2017, 'Movie', 'Grief handled warmly: it will make you cry, but it ends up comforting rather than crushing.'),
			pick('The Intouchables', 2011, 'Movie', 'A French comedy-drama about an unlikely friendship that turns a bleak situation into something warm.'),
			pick('The Perks of Being a Wallflower', 2012, 'Movie', 'For when you feel out of place: a gentle coming-of-age story about finding your people.')
		],
		faq: [
			{
				q: 'Should I watch something sad or something cheerful when I’m sad?',
				a: 'Either works, depending on whether you need release or a lift. For a good cry, pick Coco or Past Lives. For a lift, pick Ted Lasso or The Intouchables.'
			},
			{
				q: 'What if I just want to laugh?',
				a: 'Little Miss Sunshine and Ted Lasso are funny first and moving second, which makes them the safest choices on the list.'
			}
		],
		appQuery: {
			types: 'movie,series',
			vibe: 'feeling sad, want something kind and comforting that takes my feelings seriously',
			exclude: 'bleak, nihilistic'
		}
	},
	{
		slug: 'cozy-rainy-day-movies',
		kind: 'vibe',
		h1: 'Cozy movies for a rainy day',
		metaTitle: 'Cozy Movies for a Rainy Day: 8 Picks | AuraWatch',
		metaDescription:
			'Eight cozy movies for a rainy day: warm, unhurried and low-stakes, with bookshops, bakeries, small towns and nothing to be anxious about.',
		intro:
			'A rainy day wants something warm and unhurried that forgives you for wandering off to make tea. These are films with soft light, low stakes and a lot of small pleasures: food, bookshops, letters, a neighbor or two.',
		picks: [
			pick('Amélie', 2001, 'Movie', 'A whimsical Paris full of small kindnesses, ideal for half-watching with a blanket.'),
			pick('My Neighbor Totoro', 1988, 'Anime film', 'Gentle to the point of having no villain: just kids, a countryside and a forest spirit, in about 86 minutes.'),
			pick('You’ve Got Mail', 1998, 'Movie', 'Bookshops, early email and autumn in New York: comfort food in movie form.'),
			pick('Paddington', 2014, 'Movie', 'A very polite bear in London; funny and warm and never mean.'),
			pick('Little Women', 2019, 'Movie', 'Candlelit, sisterly and filled with warm colors, the right level of cozy for a long afternoon.'),
			pick('Julie & Julia', 2009, 'Movie', 'Two women and a kitchen; there’s food in nearly every scene, so don’t watch it hungry.'),
			pick('Chocolat', 2000, 'Movie', 'A small town and a chocolate shop, with a gentle streak of rebellion under all the sweetness.'),
			pick('Kiki’s Delivery Service', 1989, 'Anime film', 'A young witch starts a delivery business in a seaside town full of bakery smells.')
		],
		faq: [
			{
				q: 'What makes a movie cozy?',
				a: 'Low stakes, warm visuals, kind characters and no real danger. If you can pause it to refill your tea and miss nothing, it’s probably cozy.'
			},
			{
				q: 'Are these suitable for kids?',
				a: 'My Neighbor Totoro, Kiki’s Delivery Service and Paddington are the easiest all-ages picks. The rest are better suited to older kids and adults.'
			}
		],
		appQuery: {
			types: 'movie',
			vibe: 'cozy rainy day, warm, gentle, low stakes, feel-good',
			exclude: 'violence, gore'
		}
	},
	{
		slug: 'movies-for-a-first-date-night',
		kind: 'vibe',
		h1: 'Movies for a first date night',
		metaTitle: 'Movies for a First Date Night: 8 Picks | AuraWatch',
		metaDescription:
			'Eight movies for a first date: funny, romantic without being heavy, and easy to talk about afterward. Skip the three-hour epics.',
		intro:
			'A first-date movie has to be easy to talk about afterward and hard to be awkward during. That means funny over heavy, romantic without being steamy, and nothing that ends in a long, weepy silence. Each of these gives you something to say on the way out.',
		picks: [
			pick('Crazy, Stupid, Love', 2011, 'Movie', 'A smart rom-com with real laughs and enough surprises to keep you both talking.'),
			pick('Palm Springs', 2020, 'Movie', 'A time-loop rom-com that’s funny and a little odd, and a good prompt for what-would-you-do debates.'),
			pick('When Harry Met Sally...', 1989, 'Movie', 'The classic about whether men and women can be friends; quotable and a built-in conversation starter.'),
			pick('The Princess Bride', 1987, 'Movie', 'Adventure, romance and jokes all in one, and nearly impossible to dislike.'),
			pick('Knives Out', 2019, 'Movie', 'A whodunit is a built-in game: you’ll spend half the film whispering guesses to each other.'),
			pick('Chef', 2014, 'Movie', 'A feel-good road trip about food and family; just don’t be surprised if you book dinner afterward.'),
			pick('Before Sunrise', 1995, 'Movie', 'Two strangers talk through a night in Vienna: essentially a first date on film.'),
			pick('10 Things I Hate About You', 1999, 'Movie', 'A teen rom-com that holds up thanks to sharp writing and a Shakespeare backbone.')
		],
		faq: [
			{
				q: 'What should I avoid watching on a first date?',
				a: 'Anything very sad, very violent or very long. Heavy films are better saved for later dates, when silence afterward isn’t awkward.'
			},
			{
				q: 'Do I have to pick a rom-com?',
				a: 'No. A comedy with a romantic thread, or a mystery like Knives Out, takes the pressure off and gives you something to discuss.'
			}
		],
		appQuery: {
			types: 'movie',
			vibe: 'first date night, funny, romantic but not too heavy, easy to talk about afterwards'
		}
	},
	{
		slug: 'movies-under-90-minutes',
		kind: 'vibe',
		h1: 'Movies under 90 minutes',
		metaTitle: 'Great Movies Under 90 Minutes: 8 Picks | AuraWatch',
		metaDescription:
			'Eight great movies that run under 90 minutes, for weeknights when a full feature feels like too much. Short, tight and nothing wasted.',
		intro:
			'Short films respect your evening. Every title here runs under 90 minutes, and none of them feels squeezed to fit: each is just the length its story needs. They’re the right call for a weeknight when a full feature is too much.',
		picks: [
			pick('Toy Story', 1995, 'Movie', 'The first fully computer-animated feature, and it moves like a good short story with no wasted scene.'),
			pick('Run Lola Run', 1998, 'Movie', 'A woman has twenty minutes to find a pile of cash, and the same stretch of time plays out three different ways.'),
			pick('Rope', 1948, 'Movie', 'Hitchcock stages a murder and a dinner party in one apartment, in what looks like a handful of unbroken takes.'),
			pick('Primer', 2004, 'Movie', 'A low-budget time-travel puzzle about two friends in a garage, short but dense enough to demand a second watch.'),
			pick('Locke', 2013, 'Movie', 'One man, one car and a phone: a whole life comes apart through calls.'),
			pick('Fantastic Mr. Fox', 2009, 'Movie', 'Wes Anderson in stop-motion: quick, funny and packed with detail.'),
			pick('The Iron Giant', 1999, 'Movie', 'A boy and a giant robot in 1957: a short, beautiful animated drama that never rushes its emotions.'),
			pick('Ida', 2013, 'Movie', 'A spare, black-and-white Polish drama about a novice nun and her aunt, strikingly shot and quietly devastating.')
		],
		faq: [
			{
				q: 'Which of these are good for kids?',
				a: 'Toy Story and The Iron Giant are the easiest all-ages picks. Fantastic Mr. Fox suits slightly older kids who like dry humor.'
			},
			{
				q: 'Are there short movies that aren’t art-house?',
				a: 'Yes: Toy Story, Run Lola Run and The Iron Giant are all crowd-pleasers. Ida and Primer are the more demanding picks.'
			}
		],
		appQuery: { types: 'movie', runtime: '90', vibe: 'short and tight, no filler' }
	},
	{
		slug: 'mind-bending-movies',
		kind: 'vibe',
		h1: 'Mind-bending movies that reward a rewatch',
		metaTitle: 'Mind-Bending Movies Worth Rewatching | AuraWatch',
		metaDescription:
			'Eight mind-bending movies with twists, time loops and shifting realities, picked for how well they hold up when you watch them a second time.',
		intro:
			'A good mind-bender isn’t confusing for its own sake: it plays fair, and the second watch is better than the first because you finally see what it was doing. These eight run from approachable puzzles to ones that refuse to explain themselves.',
		picks: [
			pick('Inception', 2010, 'Movie', 'Dream heists with rules clear enough to follow and a final shot people still argue about.'),
			pick('Memento', 2000, 'Movie', 'A man with no short-term memory, told backward so you share his confusion.'),
			pick('Donnie Darko', 2001, 'Movie', 'A teenage cult classic about time travel, a giant rabbit and an approaching apocalypse.'),
			pick('Mulholland Drive', 2001, 'Movie', 'David Lynch’s dream-logic Hollywood story, deliberately built to resist a single reading.'),
			pick('Predestination', 2014, 'Movie', 'A tight time-travel thriller whose reveal makes you replay every scene in your head.'),
			pick('Coherence', 2013, 'Movie', 'A dinner party, a comet and a handful of actors: micro-budget sci-fi that gets stranger by the minute.'),
			pick('Eternal Sunshine of the Spotless Mind', 2004, 'Movie', 'A heartbreaking love story in which memories are erased scene by scene.'),
			pick('Everything Everywhere All at Once', 2022, 'Movie', 'Multiverse maximalism with a real emotional center, and far more jokes than the genre usually allows.')
		],
		faq: [
			{
				q: 'Which one should I start with?',
				a: 'Inception is the most approachable. Coherence is the best low-budget one, and Mulholland Drive is best left for last, since it rewards interpretation more than explanation.'
			},
			{
				q: 'Do I need to read explanations after watching?',
				a: 'Not for most of them. Mulholland Drive and Donnie Darko are the exceptions: they’re built to be debated, and reading other people’s theories is half the fun.'
			}
		],
		appQuery: {
			types: 'movie',
			genres: 'Sci-Fi,Thriller',
			vibe: 'mind-bending, twisty, reality-warping, rewards a rewatch'
		}
	},
	{
		slug: 'comfort-shows-to-rewatch',
		kind: 'vibe',
		h1: 'Comfort shows to rewatch',
		metaTitle: 'Comfort Shows to Rewatch: 8 Picks | AuraWatch',
		metaDescription:
			'Eight comfort shows built for rewatching: warm ensembles, low conflict and enough seasons to last a long winter.',
		intro:
			'A comfort show is one you can put on halfway through a season and still know exactly how you’ll feel. These are low-conflict, character-first series with friendly ensembles and enough episodes to last through a long winter.',
		picks: [
			pick('Parks and Recreation', 2009, 'TV series', 'A town government full of people who are relentlessly kind to each other, and possibly the most optimistic sitcom ever made.'),
			pick('Schitt’s Creek', 2015, 'TV series', 'A rich family loses everything and learns to be better to each other; it only gets warmer as it goes.'),
			pick('Gilmore Girls', 2000, 'TV series', 'Fast-talking mother-daughter banter in a town that’s stuck in autumn, a world you can move into.'),
			pick('Friends', 1994, 'TV series', 'Ten seasons of hanging out, where you know every punchline and love them anyway.'),
			pick('Frasier', 1993, 'TV series', 'A literate, farcical sitcom about two brothers, with the warmth of a reliable favorite dinner.'),
			pick('Avatar: The Last Airbender', 2005, 'TV series', 'An animated series with a real epic story, great characters and an ending that earns it.'),
			pick('The Great British Bake Off', 2010, 'TV series', 'A competition where everyone is polite and the stakes are a sponge.'),
			pick('Bob’s Burgers', 2011, 'TV series', 'Family love in an animated burger restaurant, a show that never gets mean.')
		],
		faq: [
			{
				q: 'Why do people rewatch the same show?',
				a: 'Because you know how it ends. Predictability is the point: it gives you the feeling without the stress of wondering what happens next.'
			},
			{
				q: 'Which of these will last me longest?',
				a: 'Frasier has 11 seasons and Friends has 10, so those two give you the most hours.'
			}
		],
		appQuery: {
			types: 'series',
			seasons: 'binge',
			vibe: 'comfort show to rewatch, warm ensemble, low conflict, gentle humor'
		}
	},
	{
		slug: 'family-movie-night-picks',
		kind: 'vibe',
		h1: 'Family movie night picks everyone can enjoy',
		metaTitle: 'Family Movie Night Picks: 8 Films | AuraWatch',
		metaDescription:
			'Eight family movie night picks that work for kids and adults alike: funny, inventive and free of the stuff that makes parents wince.',
		intro:
			'The best family movies work on two levels: a story kids can follow and jokes the adults actually catch. These eight have both, and none of them condescend to anyone in the room.',
		picks: [
			pick('Back to the Future', 1985, 'Movie', 'A fast, clever time-travel comedy that works equally well for ten-year-olds and their parents.'),
			pick('The Incredibles', 2004, 'Movie', 'A superhero family comedy with sharp writing and real action.'),
			pick('Spider-Man: Into the Spider-Verse', 2018, 'Movie', 'A visually inventive animated film with a big heart, especially good for teens.'),
			pick('The Mitchells vs. the Machines', 2021, 'Movie', 'A road-trip robot apocalypse about a family that doesn’t quite understand each other.'),
			pick('Paddington 2', 2017, 'Movie', 'About as close to a perfect family film as you’ll get: warm, funny and kind.'),
			pick('Spirited Away', 2001, 'Anime film', 'A gorgeous, slightly eerie fantasy that’s best for kids around eight and up.'),
			pick('School of Rock', 2003, 'Movie', 'A fake substitute teacher forms a band with a class of fifth graders, and it’s as fun as that sounds.'),
			pick('The Princess Bride', 1987, 'Movie', 'A fairy tale told as a comedy, with sword fights, a giant and plenty of quotable lines.')
		],
		faq: [
			{
				q: 'How do I pick a movie for mixed ages?',
				a: 'Look for films that work on two levels, like Paddington 2 or The Incredibles: a clear story for kids and humor or themes that land with adults.'
			},
			{
				q: 'Are any of these scary for little kids?',
				a: 'Spirited Away has some eerie scenes, and Spider-Verse has intense action. For the youngest viewers, Paddington 2 and School of Rock are the safest picks.'
			}
		],
		appQuery: {
			types: 'movie',
			maturity: 'family',
			vibe: 'family movie night, fun for kids and adults, nothing too scary'
		}
	},
	{
		slug: 'spooky-movies-for-people-who-hate-horror',
		kind: 'vibe',
		h1: 'Spooky movies for people who hate horror',
		metaTitle: 'Spooky Movies for People Who Hate Horror | AuraWatch',
		metaDescription:
			'Eight spooky movies for people who don’t like horror: atmosphere and monsters, with the gore dialed down and the fun dialed up.',
		intro:
			'Plenty of people love Halloween and hate being genuinely scared. These are the films that give you the atmosphere, the ghosts and the monsters, with jokes or heart doing most of the work and not much gore.',
		picks: [
			pick('Shaun of the Dead', 2004, 'Movie', 'Zombies played for laughs: there is some gore, but the jokes keep the fear in check.'),
			pick('Ghostbusters', 1984, 'Movie', 'Ghosts as a small business: spooky imagery, but the heart of it is a comedy.'),
			pick('Coraline', 2009, 'Movie', 'A creepy stop-motion fairy tale with unsettling imagery and no gore.'),
			pick('Beetlejuice', 1988, 'Movie', 'A haunted-house comedy with great design, more silly than scary.'),
			pick('Gremlins', 1984, 'Movie', 'Mischievous monsters in a Christmas setting, with a chaotic sense of humor.'),
			pick('The Sixth Sense', 1999, 'Movie', 'A ghost story told through a child’s eyes, more sad and mysterious than gory, with a famous twist.'),
			pick('Zombieland', 2009, 'Movie', 'A comic road trip through a zombie wasteland, with rules for survival and more laughs than scares.'),
			pick('Tremors', 1990, 'Movie', 'Giant underground worms terrorize a desert town in a B-movie that never takes itself seriously.')
		],
		faq: [
			{
				q: 'Which of these is the least scary?',
				a: 'Ghostbusters and Beetlejuice. Both are comedies first, with spooky settings and creatures doing the work that jump scares usually do.'
			},
			{
				q: 'Which one has the best twist?',
				a: 'The Sixth Sense. Go in knowing as little as possible about it.'
			}
		],
		appQuery: {
			types: 'movie',
			vibe: 'spooky but fun, atmospheric, not too scary',
			exclude: 'gore, torture, jump scares'
		}
	},
	{
		slug: 'miniseries-to-finish-in-a-weekend',
		kind: 'vibe',
		h1: 'Miniseries you can finish in a weekend',
		metaTitle: 'Miniseries to Finish in a Weekend: 8 Picks | AuraWatch',
		metaDescription:
			'Eight tightly told miniseries and short-run shows you can finish in a weekend, with no filler and a proper ending.',
		intro:
			'A short series asks for a weekend, not a season-long commitment, and it can afford to end properly. These eight are tightly told and run between five and twelve episodes, so you can see the whole story before Monday.',
		picks: [
			pick('Chernobyl', 2019, 'TV series', 'Five episodes of gripping, slow dread about the 1986 disaster and the cover-up, hard to watch and harder to stop.'),
			pick('The Queen’s Gambit', 2020, 'TV series', 'A chess prodigy’s rise in the 1960s that makes chess feel like a high-stakes sport.'),
			pick('Fleabag', 2016, 'TV series', 'Two six-episode seasons of sharp, painful comedy that you can finish in an evening or two.'),
			pick('Mare of Easttown', 2021, 'TV series', 'A small-town murder mystery with a great lead performance and a twist nearly every week.'),
			pick('Beef', 2023, 'TV series', 'A road-rage incident escalates into a war between two strangers, funny and bleak in equal parts.'),
			pick('The Night Of', 2016, 'TV series', 'A courtroom crime drama that starts with a single bad night and keeps tightening.'),
			pick('Normal People', 2020, 'TV series', 'A quiet romance told in short episodes, intimate and unhurried.'),
			pick('Station Eleven', 2021, 'TV series', 'A post-pandemic story about artists and memory, gentler than the apocalypse genre usually is.')
		],
		faq: [
			{
				q: 'How long does each of these take?',
				a: 'Most run between 5 and 12 episodes. Chernobyl is the shortest at five, and Fleabag and Normal People each run 12 shorter episodes.'
			},
			{
				q: 'Which is the lightest?',
				a: 'Fleabag is the funniest, though it has a painful side. Mare of Easttown and The Night Of are heavier, and Chernobyl is the most harrowing.'
			}
		],
		appQuery: {
			types: 'series',
			seasons: 'mini',
			vibe: 'tightly told limited series, one season, hard to stop watching'
		}
	},
	{
		slug: 'anime-for-people-who-dont-watch-anime',
		kind: 'vibe',
		h1: 'Anime for people who don’t watch anime',
		metaTitle: 'Anime for People Who Don’t Watch Anime | AuraWatch',
		metaDescription:
			'Eight anime that make a good first step: acclaimed films and short, polished series that need no prior knowledge of the medium.',
		intro:
			'Anime is a medium, not a genre, which makes it hard to know where to start. These are the ones that work for people who don’t usually watch it: self-contained stories, strong characters and nothing you have to decode.',
		picks: [
			pick('Your Name', 2016, 'Anime film', 'A body-swap romance with a twist and breathtaking visuals, and a worldwide hit.'),
			pick('Spirited Away', 2001, 'Anime film', 'The gateway film for many viewers, and the first anime to win the Best Animated Feature Oscar.'),
			pick('Cowboy Bebop', 1998, 'Anime series', 'A jazz-scored space western with mostly self-contained episodes, which makes it easy to jump into.'),
			pick('Fullmetal Alchemist: Brotherhood', 2009, 'Anime series', 'A complete story in 64 episodes, regularly named as a first recommendation.'),
			pick('Death Note', 2006, 'Anime series', 'A cat-and-mouse thriller between a student and a detective: short and gripping.'),
			pick('Haikyu!!', 2014, 'Anime series', 'A volleyball series that makes you care about every point, even if you don’t care about sports.'),
			pick('Spy x Family', 2022, 'Anime series', 'A spy, an assassin and a telepath pretend to be a family: funny, sweet and easy to start.'),
			pick('Howl’s Moving Castle', 2004, 'Anime film', 'A Ghibli romance and fantasy built around a castle on legs.')
		],
		faq: [
			{
				q: 'Should I start with a film or a series?',
				a: 'Films give you a complete story in two hours: Spirited Away or Your Name. For a series, Death Note is the shortest commitment.'
			},
			{
				q: 'Should I watch subbed or dubbed?',
				a: 'Either is fine. Most of these have good English dubs, and subtitles let you hear the original performances. Pick whichever lets you actually pay attention.'
			}
		],
		appQuery: {
			types: 'anime',
			vibe: 'a good first anime for someone new to the medium, accessible and polished'
		}
	}
];

export const LANDING_PAGES: LandingPage[] = [...LIKE_PAGES, ...VIBE_PAGES];

export function getLandingPage(kind: LandingKind, slug: string): LandingPage | undefined {
	return LANDING_PAGES.find((p) => p.kind === kind && p.slug === slug);
}

export function landingPath(page: Pick<LandingPage, 'kind' | 'slug'>): string {
	return page.kind === 'like' ? `/like/${page.slug}` : `/vibes/${page.slug}`;
}

// deep link into the home form; only uses params parseVibeSearchParams understands
export function landingAppHref(page: LandingPage): string {
	const qs = new URLSearchParams();
	for (const [k, v] of Object.entries(page.appQuery)) {
		if (v) qs.set(k, v);
	}
	const s = qs.toString();
	return s ? `/?${s}` : '/';
}

// other pages worth linking to: same medium first, then shared picks, then whatever is left
export function relatedLandingPages(page: LandingPage, limit = 5): LandingPage[] {
	const mine = new Set(page.picks.map((p) => p.title));
	return LANDING_PAGES.map((other, i) => {
		if (other === page) return null;
		let score = 0;
		if (other.kind === page.kind) score += 1;
		if (page.medium && other.medium === page.medium) score += 2;
		for (const p of other.picks) if (mine.has(p.title)) score += 3;
		return { other, score, i };
	})
		.filter((x): x is { other: LandingPage; score: number; i: number } => x !== null)
		.sort((a, b) => b.score - a.score || a.i - b.i)
		.slice(0, limit)
		.map((x) => x.other);
}
