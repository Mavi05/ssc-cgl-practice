// Hand-written General Awareness and English questions. In each row the FIRST option is correct;
// options are shuffled when shown. Saved results point to rows by position, so never insert, delete or
// reorder rows. Add new ones at the very bottom of this file with GA.push(...) or EN.push(...).
const row = t => ([q, a, b, c, d, why]) => ({ t, q, o: [a, b, c, d], why });
const GA = [
  ...[
    ['Who founded the Maurya dynasty?', 'Chandragupta Maurya', 'Ashoka', 'Bindusara', 'Bimbisara', 'Chandragupta overthrew the Nandas around 321 BCE with the help of Chanakya. Bindusara and Ashoka followed him.'],
    ['The Great Bath was found at which Indus Valley site?', 'Mohenjo-daro', 'Harappa', 'Lothal', 'Kalibangan', 'The Great Bath is at Mohenjo-daro in Sindh. Lothal is known for its dockyard.'],
    ['The First Battle of Panipat (1526) was fought between Babur and whom?', 'Ibrahim Lodi', 'Rana Sanga', 'Hemu', 'Sher Shah Suri', 'Babur beat Ibrahim Lodi and began Mughal rule. Rana Sanga fought him at Khanwa in 1527.'],
    ['The Permanent Settlement of Bengal (1793) was introduced by whom?', 'Lord Cornwallis', 'Lord Wellesley', 'Warren Hastings', 'Lord Dalhousie', 'Cornwallis fixed the land revenue payable by zamindars in 1793.'],
    ['In which year did the Jallianwala Bagh massacre take place?', '1919', '1917', '1920', '1922', 'It took place on 13 April 1919 in Amritsar.'],
    ['Who was the first President of the Indian National Congress (1885)?', 'W. C. Bonnerjee', 'A. O. Hume', 'Dadabhai Naoroji', 'Surendranath Banerjee', 'Bonnerjee presided over the first session in Bombay. Hume was a founder, not the president.'],
    ['The Dandi March (1930) was a protest against which law?', 'Salt tax', 'Rowlatt Act', 'Partition of Bengal', 'Vernacular Press Act', 'Gandhi walked from Sabarmati to Dandi to break the salt law.'],
    ['Who wrote the Arthashastra?', 'Kautilya', 'Kalidasa', 'Megasthenes', 'Banabhatta', 'Kautilya is also called Chanakya. Megasthenes wrote Indica.'],
    ['The Quit India Movement was launched in which year?', '1942', '1940', '1930', '1945', 'It began in August 1942 with the call “Do or Die”.'],
    ['Which Mughal emperor built the Red Fort in Delhi?', 'Shah Jahan', 'Akbar', 'Aurangzeb', 'Humayun', 'Shah Jahan built it when he moved the capital to Shahjahanabad.'],
    ['Who founded the Arya Samaj in 1875?', 'Swami Dayananda Saraswati', 'Raja Ram Mohan Roy', 'Swami Vivekananda', 'Keshab Chandra Sen', 'Ram Mohan Roy founded the Brahmo Samaj and Vivekananda the Ramakrishna Mission.'],
    ['Which Gupta ruler is called the “Napoleon of India”?', 'Samudragupta', 'Chandragupta I', 'Skandagupta', 'Kumaragupta I', 'The historian V. A. Smith used the name for Samudragupta’s conquests, recorded on the Allahabad pillar.'],
    ['The Battle of Plassey was fought in which year?', '1757', '1764', '1761', '1748', 'Clive defeated Siraj-ud-Daulah in 1757. Buxar was 1764 and the Third Battle of Panipat 1761.'],
    ['Who gave the slogan “Swaraj is my birthright and I shall have it”?', 'Bal Gangadhar Tilak', 'Subhas Chandra Bose', 'Lala Lajpat Rai', 'Bhagat Singh', 'It is Tilak’s slogan, linked with the Home Rule movement.'],
    ['Gautama Buddha gave his first sermon at which place?', 'Sarnath', 'Bodh Gaya', 'Kushinagar', 'Lumbini', 'He was born at Lumbini, gained enlightenment at Bodh Gaya and died at Kushinagar.'],
  ].map(row('History')),
  ...[
    ['Which Article of the Constitution abolishes untouchability?', 'Article 17', 'Article 14', 'Article 21', 'Article 19', 'Article 14 is equality before law, 19 covers freedoms and 21 protects life and liberty.'],
    ['Which Article gives the right to constitutional remedies?', 'Article 32', 'Article 30', 'Article 44', 'Article 51A', 'B. R. Ambedkar called Article 32 the heart and soul of the Constitution.'],
    ['Fundamental Duties were added by which amendment?', '42nd', '44th', '52nd', '73rd', 'The 42nd Amendment (1976) added Part IVA on the advice of the Swaran Singh Committee.'],
    ['What is the minimum age to become President of India?', '35 years', '30 years', '25 years', '40 years', 'It is 35 for President, 30 for the Rajya Sabha and 25 for the Lok Sabha.'],
    ['Who is the ex-officio Chairman of the Rajya Sabha?', 'Vice-President of India', 'President of India', 'Prime Minister', 'Speaker of the Lok Sabha', 'Articles 64 and 89 make the Vice-President the Chairman.'],
    ['Which amendment lowered the voting age from 21 to 18?', '61st', '42nd', '73rd', '86th', 'The 61st Amendment Act was passed in 1988 and took effect in 1989.'],
    ['The Directive Principles of State Policy are in which Part of the Constitution?', 'Part IV', 'Part III', 'Part II', 'Part V', 'Part III has Fundamental Rights and Part II has citizenship.'],
    ['The idea of Directive Principles was borrowed from which country?', 'Ireland', 'USA', 'Australia', 'Canada', 'Fundamental Rights came from the USA, and the concurrent list from Australia.'],
    ['Under which Article can the President proclaim a national emergency?', 'Article 352', 'Article 356', 'Article 360', 'Article 370', 'Article 356 is President’s rule in a state and Article 360 is financial emergency.'],
    ['Who chaired the Drafting Committee of the Constitution?', 'B. R. Ambedkar', 'Rajendra Prasad', 'Jawaharlal Nehru', 'B. N. Rau', 'Rajendra Prasad presided over the Constituent Assembly and B. N. Rau was its adviser.'],
    ['A Money Bill can be introduced only in which House?', 'Lok Sabha', 'Rajya Sabha', 'Either House', 'A joint sitting', 'Under Article 109 it starts in the Lok Sabha. The Rajya Sabha can hold it for at most 14 days.'],
    ['The 73rd Constitutional Amendment deals with what?', 'Panchayati Raj', 'Municipalities', 'Anti-defection', 'Right to education', 'The 74th covers municipalities, the 52nd anti-defection and the 86th education.'],
    ['Which writ literally means “you may have the body”?', 'Habeas corpus', 'Mandamus', 'Certiorari', 'Quo warranto', 'Habeas corpus protects against unlawful detention.'],
    ['Which Schedule of the Constitution lists the recognised languages?', 'Eighth', 'Seventh', 'Ninth', 'Tenth', 'It has 22 languages. The Seventh Schedule has the Union, State and Concurrent lists.'],
    ['The Comptroller and Auditor General of India is appointed by whom?', 'President of India', 'Prime Minister', 'Parliament', 'Finance Minister', 'The President appoints the CAG under Article 148.'],
  ].map(row('Polity')),
  ...[
    ['Which is the longest river in peninsular India?', 'Godavari', 'Krishna', 'Narmada', 'Mahanadi', 'At about 1,465 km, the Godavari is often called the Dakshin Ganga.'],
    ['The Tropic of Cancer does NOT pass through which state?', 'Odisha', 'Rajasthan', 'Tripura', 'Jharkhand', 'It crosses Gujarat, Rajasthan, Madhya Pradesh, Chhattisgarh, Jharkhand, West Bengal, Tripura and Mizoram.'],
    ['Which soil is best suited to growing cotton?', 'Black soil', 'Alluvial soil', 'Laterite soil', 'Red soil', 'Black (regur) soil holds moisture well and covers much of the Deccan.'],
    ['Which strait separates India from Sri Lanka?', 'Palk Strait', 'Malacca Strait', 'Bering Strait', 'Strait of Hormuz', 'The Palk Strait lies between Tamil Nadu and northern Sri Lanka.'],
    ['In which layer of the atmosphere do most weather events occur?', 'Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere', 'The troposphere is the lowest layer and holds most of the water vapour.'],
    ['Nathu La pass is in which state?', 'Sikkim', 'Himachal Pradesh', 'Uttarakhand', 'Arunachal Pradesh', 'Nathu La connects Sikkim with Tibet.'],
    ['Which is the highest peak lying in India?', 'Kangchenjunga', 'Nanda Devi', 'Kamet', 'Anamudi', 'Kangchenjunga (8,586 m) is on the Sikkim–Nepal border. Nanda Devi is the highest entirely within India.'],
    ['Chilika Lake is in which state?', 'Odisha', 'Kerala', 'Andhra Pradesh', 'Tamil Nadu', 'Chilika is a large brackish-water lagoon on the Odisha coast.'],
    ['Which line divides the Earth into the Northern and Southern Hemispheres?', 'Equator', 'Prime Meridian', 'Tropic of Cancer', 'International Date Line', 'The Equator is 0° latitude. The Prime Meridian is 0° longitude.'],
    ['Kaziranga National Park is famous for which animal?', 'One-horned rhinoceros', 'Asiatic lion', 'Snow leopard', 'Wild ass', 'Kaziranga is in Assam. Asiatic lions live in Gir, Gujarat.'],
    ['The Hirakud Dam is built on which river?', 'Mahanadi', 'Krishna', 'Tapi', 'Damodar', 'Hirakud is near Sambalpur in Odisha.'],
    ['Indian Standard Time is based on which longitude?', '82°30′ E', '80° E', '85°30′ E', '78°30′ E', 'The line passes near Mirzapur and puts IST 5 h 30 min ahead of GMT.'],
  ].map(row('Geography')),
  ...[
    ['Who decides the repo rate in India?', 'Monetary Policy Committee of the RBI', 'Ministry of Finance', 'SEBI', 'NITI Aayog', 'The six-member committee was set up in 2016.'],
    ['In which year was the Reserve Bank of India nationalised?', '1949', '1935', '1947', '1955', 'The RBI was set up in 1935 and nationalised on 1 January 1949.'],
    ['Goods and Services Tax (GST) came into force in India on which date?', '1 July 2017', '1 April 2017', '1 July 2016', '1 April 2018', 'It followed the 101st Constitutional Amendment.'],
    ['Which of these is a direct tax?', 'Income tax', 'GST', 'Customs duty', 'Excise duty', 'A direct tax is paid by the person on whom it is levied.'],
    ['NITI Aayog replaced which body?', 'Planning Commission', 'Finance Commission', 'National Development Council', 'Election Commission', 'It replaced the Planning Commission on 1 January 2015.'],
    ['When too much money chases too few goods, the result is called what?', 'Inflation', 'Deflation', 'Recession', 'Stagnation', 'It is a general and lasting rise in prices.'],
    ['Which body regulates the securities market in India?', 'SEBI', 'RBI', 'IRDAI', 'NABARD', 'IRDAI regulates insurance and NABARD supports rural credit.'],
    ['India’s First Five-Year Plan (1951–56) gave priority to which sector?', 'Agriculture', 'Heavy industry', 'Services', 'Defence', 'The Second Plan, based on the Mahalanobis model, moved the focus to heavy industry.'],
    ['Fiscal deficit equals total expenditure minus what?', 'Total receipts excluding borrowings', 'Tax revenue only', 'Revenue receipts only', 'Interest payments', 'It shows how much the government has to borrow.'],
  ].map(row('Economy')),
  ...[
    ['What is the SI unit of force?', 'Newton', 'Joule', 'Pascal', 'Watt', 'Joule is for energy, pascal for pressure and watt for power.'],
    ['Lack of which vitamin causes scurvy?', 'Vitamin C', 'Vitamin A', 'Vitamin D', 'Vitamin K', 'Lack of A causes night blindness, D rickets and K poor clotting.'],
    ['Which part of the cell is called its powerhouse?', 'Mitochondrion', 'Nucleus', 'Ribosome', 'Golgi body', 'Mitochondria release energy as ATP.'],
    ['What is the chemical name of baking soda?', 'Sodium bicarbonate', 'Sodium carbonate', 'Calcium carbonate', 'Sodium hydroxide', 'Washing soda is sodium carbonate and caustic soda is sodium hydroxide.'],
    ['Which gas is most abundant in the Earth’s atmosphere?', 'Nitrogen', 'Oxygen', 'Argon', 'Carbon dioxide', 'Nitrogen is about 78%, oxygen about 21%.'],
    ['Which mirror is used as a rear-view mirror in vehicles?', 'Convex', 'Concave', 'Plane', 'Cylindrical', 'A convex mirror gives an upright image and a wide view.'],
    ['Which blood group is known as the universal donor?', 'O negative', 'AB positive', 'A positive', 'B negative', 'AB positive is the universal recipient.'],
    ['What is the pH of pure water at 25 °C?', '7', '0', '14', '5', 'Below 7 is acidic and above 7 is basic.'],
    ['Which is the largest gland in the human body?', 'Liver', 'Pancreas', 'Thyroid', 'Pituitary', 'The liver makes bile. The pituitary is often called the master gland.'],
    ['Which metal is liquid at room temperature?', 'Mercury', 'Sodium', 'Lead', 'Aluminium', 'Mercury’s symbol is Hg.'],
    ['Malaria is caused by which type of organism?', 'Protozoan', 'Virus', 'Bacterium', 'Fungus', 'Plasmodium is a protozoan spread by the female Anopheles mosquito.'],
    ['The process by which plants lose water vapour through leaves is called what?', 'Transpiration', 'Respiration', 'Photosynthesis', 'Germination', 'Most of it happens through the stomata.'],
    ['Which law explains the recoil of a gun?', 'Newton’s third law', 'Newton’s first law', 'Hooke’s law', 'Boyle’s law', 'The bullet and gun push each other with equal and opposite force.'],
    ['Sound cannot travel through which of these?', 'Vacuum', 'Water', 'Steel', 'Air', 'Sound needs a medium, and travels fastest in solids.'],
    ['Which acid is found in ant stings?', 'Formic acid', 'Citric acid', 'Lactic acid', 'Acetic acid', 'Citric acid is in lemons, lactic in curd and acetic in vinegar.'],
  ].map(row('Science')),
  ...[
    ['Kathakali is a classical dance of which state?', 'Kerala', 'Tamil Nadu', 'Odisha', 'Manipur', 'Bharatanatyam is from Tamil Nadu and Odissi from Odisha.'],
    ['Bihu is the main festival of which state?', 'Assam', 'Punjab', 'Kerala', 'Bihar', 'Assam has three Bihus: Rongali, Kongali and Bhogali.'],
    ['Pandit Ravi Shankar was famous for playing which instrument?', 'Sitar', 'Tabla', 'Sarod', 'Shehnai', 'Bismillah Khan played the shehnai, Zakir Hussain the tabla and Amjad Ali Khan the sarod.'],
    ['Who wrote “Gitanjali”?', 'Rabindranath Tagore', 'Bankim Chandra Chattopadhyay', 'Sarojini Naidu', 'Premchand', 'Tagore won the 1913 Nobel Prize in Literature, largely for it.'],
    ['Madhubani painting comes from which state?', 'Bihar', 'Maharashtra', 'Rajasthan', 'Gujarat', 'It comes from the Mithila region. Warli is from Maharashtra.'],
    ['The Sun Temple at Konark is in which state?', 'Odisha', 'Gujarat', 'Karnataka', 'Madhya Pradesh', 'King Narasimhadeva I built it in the 13th century. Modhera in Gujarat also has a sun temple.'],
    ['Garba is a folk dance of which state?', 'Gujarat', 'Rajasthan', 'Punjab', 'Haryana', 'Garba is danced at Navratri. Ghoomar is from Rajasthan.'],
    ['How many players of one team are on the field in kabaddi?', '7', '9', '5', '11', 'Kho-kho has 9 on the field and basketball 5.'],
    ['Who wrote India’s national song, “Vande Mataram”?', 'Bankim Chandra Chattopadhyay', 'Rabindranath Tagore', 'Muhammad Iqbal', 'Subramania Bharati', 'It appears in his novel Anandamath. Tagore wrote the national anthem.'],
  ].map(row('Culture')),
];

const err = ([a, b, c, i, why]) => ({ t: 'Spot the error', q: `Find the part with an error. If there is none, choose “No error”.<br><b>${a} / ${b} / ${c}</b>`, o: [a, b, c, 'No error'], a: i, fixed: true, why });
const EN = [
  ...[
    ['One of the boys', 'have forgotten', 'his bag in the bus', 1, '“One of the boys” is singular, so it takes “has forgotten”.'],
    ['He is senior', 'than me', 'by three years', 1, '“Senior” takes “to”, not “than”: senior to me.'],
    ['Each of the students', 'was given a book', 'at the end of the day', 3, '“Each” correctly takes the singular “was”.'],
    ['She has been living', 'in this city', 'since ten years', 2, 'Use “for” with a length of time: for ten years.'],
    ['No sooner did the bell ring', 'when the children', 'ran out of the class', 1, '“No sooner” pairs with “than”: than the children.'],
    ['The furniture', 'in this room', 'are very old', 2, '“Furniture” is uncountable and takes a singular verb: is very old.'],
    ['If I was you', 'I would accept', 'the offer at once', 0, 'An unreal condition takes “were”: If I were you.'],
    ['Neither the captain', 'nor the players', 'were ready for the match', 3, 'With “neither … nor”, the verb agrees with the nearer subject, “players”, so “were” is right.'],
    ['He is one of the most honest man', 'that I have ever met', 'in my life', 0, '“One of the most” takes a plural noun: men.'],
  ].map(err),
  ...[
    ['He <u>prevented me to go</u> there.', 'prevented me from going', 'prevented me for going', 'prevented to me going', 'No improvement', '“Prevent” takes “from” + -ing.'],
    ['I <u>look forward to meet</u> you.', 'look forward to meeting', 'look forward for meeting', 'am look forward to meet', 'No improvement', 'Here “to” is a preposition, so it takes the -ing form.'],
    ['The train <u>had left before</u> we reached the station.', 'No improvement', 'has left before', 'left after', 'would leave before', 'The earlier of two past actions takes the past perfect.'],
    ['She is <u>too weak that she cannot</u> walk.', 'so weak that she cannot', 'very weak that she cannot', 'too weak to cannot', 'No improvement', 'The pattern is “so … that”.'],
    ['He asked me <u>where was I going</u>.', 'where I was going', 'where am I going', 'where I am going', 'No improvement', 'A reported question uses statement word order, and the tense moves back.'],
    ['You <u>should have to respect</u> your elders.', 'should respect', 'should had respected', 'should to respect', 'No improvement', '“Should” is followed directly by the base verb.'],
  ].map(([q, ...x]) => row('Sentence improvement')(['Choose the best replacement for the underlined part.<br>' + q, ...x])),
  ...[
    ['The committee is responsible ______ the delay.', 'for', 'of', 'to', 'with', 'We are responsible for a thing and responsible to a person.'],
    ['He was accused ______ theft.', 'of', 'for', 'with', 'about', '“Accused” takes “of”; “charged” takes “with”.'],
    ['Hardly had I reached home ______ it began to rain.', 'when', 'than', 'then', 'while', '“Hardly” pairs with “when”; “no sooner” pairs with “than”.'],
    ['The old bridge ______ under the weight of the truck.', 'collapsed', 'collided', 'collected', 'concluded', '“Collapsed” means fell down suddenly.'],
    ['She has a good command ______ English.', 'of', 'on', 'over to', 'in', 'The set phrase is “command of a language”.'],
    ['______ he worked hard, he could not pass.', 'Although', 'Because', 'Unless', 'Since', 'The two halves contrast, so “although” fits.'],
  ].map(([q, ...x]) => row('Fill in the blank')(['Fill in the blank.<br>' + q, ...x])),
  ...[
    ['ABUNDANT', 'Plentiful', 'Scarce', 'Absent', 'Costly', 'Abundant means available in large amounts.'], ['CANDID', 'Frank', 'Sweet', 'Secretive', 'Clever', 'Candid means honest and direct.'], ['DILIGENT', 'Hard-working', 'Lazy', 'Gentle', 'Proud', 'Diligent means careful and hard-working.'],
    ['OBSOLETE', 'Outdated', 'Modern', 'Stubborn', 'Hidden', 'Obsolete means no longer in use.'], ['METICULOUS', 'Very careful', 'Careless', 'Merciful', 'Quick', 'Meticulous means attentive to every detail.'], ['ALLEVIATE', 'Relieve', 'Worsen', 'Lift up', 'Permit', 'Alleviate means to make pain or a problem less severe.'],
  ].map(([w, ...x]) => row('Synonyms')([`Choose the word closest in meaning to <b>${w}</b>.`, ...x])),
  ...[
    ['TRANSPARENT', 'Opaque', 'Clear', 'Fragile', 'Shiny', 'Transparent things let light through; opaque things do not.'], ['EXPAND', 'Contract', 'Extend', 'Explain', 'Export', 'Here “contract” means to become smaller.'], ['HUMBLE', 'Arrogant', 'Modest', 'Poor', 'Polite', 'Arrogant means having too high an opinion of oneself.'],
    ['ARTIFICIAL', 'Natural', 'False', 'Artistic', 'Beautiful', 'Artificial means made by people.'], ['VAGUE', 'Precise', 'Unclear', 'Empty', 'Ancient', 'Vague means not clear or exact.'], ['HOSTILE', 'Friendly', 'Angry', 'Foreign', 'Fragile', 'Hostile means unfriendly or opposed.'],
  ].map(([w, ...x]) => row('Antonyms')([`Choose the word opposite in meaning to <b>${w}</b>.`, ...x])),
  ...[
    ['To burn the midnight oil', 'To work late into the night', 'To waste money', 'To start a quarrel', 'To sleep early', 'It recalls studying by an oil lamp.'], ['A piece of cake', 'Something very easy', 'A small reward', 'A birthday gift', 'A share of profit', 'It describes a very easy task.'], ['To let the cat out of the bag', 'To reveal a secret', 'To set an animal free', 'To make a mistake', 'To escape danger', 'It usually means revealing a secret by accident.'],
    ['Once in a blue moon', 'Very rarely', 'Every month', 'At night', 'Suddenly', 'A blue moon is a rare event.'], ['To turn a deaf ear', 'To refuse to listen', 'To become deaf', 'To listen carefully', 'To speak loudly', 'It means ignoring what someone says.'], ['To beat around the bush', 'To avoid the main point', 'To search thoroughly', 'To defeat someone easily', 'To work in a garden', 'It means talking without coming to the point.'],
  ].map(([w, ...x]) => row('Idioms')([`What does the idiom mean?<br><b>${w}</b>`, ...x])),
  ...[
    ['One who does not believe in the existence of God', 'Atheist', 'Theist', 'Agnostic', 'Monk', 'An agnostic holds that God’s existence cannot be known.'], ['A person who can speak many languages', 'Polyglot', 'Linguist’s aide', 'Orator', 'Bigot', 'Poly means many and glot means tongue.'], ['A life history written by the person themselves', 'Autobiography', 'Biography', 'Bibliography', 'Chronicle', 'A biography is written by someone else.'],
    ['A statement that can have two meanings', 'Ambiguous', 'Ambidextrous', 'Unanimous', 'Anonymous', 'Ambidextrous means able to use both hands equally well.'], ['A place where birds are kept', 'Aviary', 'Apiary', 'Aquarium', 'Granary', 'Bees are kept in an apiary and grain in a granary.'], ['That which cannot be avoided', 'Inevitable', 'Invisible', 'Inaudible', 'Illegible', 'Inaudible cannot be heard and illegible cannot be read.'],
  ].map(([w, ...x]) => row('One-word substitution')([`Choose one word for: <b>${w}</b>`, ...x])),
  ...[
    ['Accommodate', 'Accomodate', 'Acommodate', 'Acomodate', 'Double c and double m.'], ['Occurrence', 'Occurence', 'Ocurrence', 'Occurrance', 'Double c, double r, then -ence.'], ['Privilege', 'Priviledge', 'Privelege', 'Privilage', 'There is no d, and it ends in -lege.'],
    ['Embarrass', 'Embarass', 'Embarras', 'Emberrass', 'Double r and double s.'], ['Separate', 'Seperate', 'Separete', 'Saperate', 'Remember “a rat” in sep-a-rat-e.'], ['Conscientious', 'Consciencious', 'Conscientous', 'Concientious', 'It keeps the “sci” of conscience and ends in -tious.'],
  ].map(([a, b, c, d, w]) => row('Spelling')(['Choose the correctly spelt word.', a, b, c, d, w])),
  ...[
    ['The gardener waters the plants every day.', 'The plants are watered by the gardener every day.', 'The plants were watered by the gardener every day.', 'The plants are being watered by the gardener every day.', 'The plants have been watered by the gardener every day.', 'Simple present passive: is/are + past participle.'],
    ['Someone has stolen my purse.', 'My purse has been stolen.', 'My purse was stolen.', 'My purse had been stolen.', 'My purse is stolen.', 'Present perfect passive: has/have been + past participle.'],
    ['Who broke the window?', 'By whom was the window broken?', 'By who the window was broken?', 'By whom the window was broken?', 'Who was the window broken?', '“Who” becomes “by whom”, followed by the verb and then the subject.'],
  ].map(([q, ...x]) => row('Active & passive voice')(['Choose the correct passive form.<br><b>' + q + '</b>', ...x])),
  ...[
    ['He said, “I am writing a letter.”', 'He said that he was writing a letter.', 'He said that I was writing a letter.', 'He said that he is writing a letter.', 'He said that he had written a letter.', 'The pronoun changes to “he”, and present continuous becomes past continuous.'],
    ['She said to me, “Do you like music?”', 'She asked me if I liked music.', 'She asked me that I liked music.', 'She asked me if I like music.', 'She asked me did I like music.', 'Yes/no questions use “if” or “whether”, and the tense moves back.'],
    ['The teacher said, “The Earth moves round the Sun.”', 'The teacher said that the Earth moves round the Sun.', 'The teacher said that the Earth moved round the Sun.', 'The teacher said that the Earth had moved round the Sun.', 'The teacher said that the Earth was moving round the Sun.', 'A universal truth keeps the present tense.'],
  ].map(([q, ...x]) => row('Direct & indirect speech')(['Choose the correct indirect form.<br><b>' + q + '</b>', ...x])),
  ...[
    ['P. Soon the sky grew dark and it began to pour.<br>Q. Last Sunday we went to the hills for a picnic.<br>R. When it finally stopped, we ate our lunch in the wet grass and laughed.<br>S. We had just spread our mats when we heard thunder.', 'QSPR', 'QPSR', 'SQPR', 'PQSR', 'Q sets the scene, S brings the thunder, P the rain, and R says when it stopped.'],
    ['P. He therefore tried again, this time with a longer rope.<br>Q. A farmer once dropped his bucket into a deep well.<br>R. At last he felt it catch, and he pulled the bucket out.<br>S. His first attempt to hook it failed because the rope was too short.', 'QSPR', 'QPSR', 'QRSP', 'SQPR', 'Q introduces the farmer, S gives the first attempt, P (“therefore … again”) follows it, and R ends it.'],
    ['P. These seeds then travel far on the wind.<br>Q. Many plants cannot spread their seeds on their own.<br>R. Some, like the dandelion, therefore grow seeds with light, feathery tops.<br>S. Where they land, new plants begin to grow.', 'QRPS', 'QPRS', 'RQPS', 'PSQR', 'Q states the problem, R the solution, P what “these seeds” do, and S the result.'],
  ].map(([q, ...x]) => row('Sentence order')(['Put the sentences in the correct order.<br>' + q, ...x])),
];
const cloze = (text, rows) => rows.map(([a, b, c, d, why], i) => ({ t: 'Cloze passage', passage: text, q: `Choose the best word for blank (${i + 1}).`, o: [a, b, c, d], why }));
const CLOZE = [];
for (const c of [
  cloze('Libraries were once quiet rooms full of books. Today many of them have (1) into busy community centres. People still come to (2) books, but they also come to use computers, attend classes and meet others. This change has not been (3) for librarians, who have had to learn new skills. (4), most of them say that the work is more rewarding than before. A good library, they believe, should be open to everyone, (5) of age or income.', [
    ['turned', 'fallen', 'looked', 'given', '“Turn into” means become.'], ['borrow', 'lend', 'owe', 'hire out', 'The reader borrows; the library lends.'], ['easy', 'easily', 'ease', 'easier than', 'An adjective is needed after “has not been”.'], ['However', 'Therefore', 'Because', 'Unless', 'The sentence contrasts with the difficulty just mentioned.'], ['regardless', 'because', 'instead', 'ahead', '“Regardless of” means without considering.']]),
  cloze('The honeybee is a small insect, but farmers (1) on it heavily. As a bee moves from flower to flower in (2) of nectar, it carries pollen with it. Without this service, many crops would (3) far less fruit. In recent years, the number of bees has (4) in several countries. Scientists blame pesticides, disease and the loss of wild flowers. If we want to protect our food, we must (5) steps to protect the bee.', [
    ['depend', 'insist', 'put', 'spend', '“Depend on” means rely on.'], ['search', 'searching', 'spite', 'charge', 'The phrase is “in search of”.'], ['produce', 'reduce', 'introduce', 'deduce', 'Crops produce fruit.'], ['declined', 'refused', 'rejected', 'denied', 'A number declines, meaning it falls.'], ['take', 'do', 'make', 'give', 'The phrase is “take steps”.']]),
  cloze('Ravi had never travelled alone before. When the train finally (1) the station, he waved to his parents until they were out of sight. He was nervous, but he was (2) excited. An old man sitting (3) him offered him some oranges and began to tell stories (4) his own first journey. By the time they reached Nagpur, Ravi had (5) all about his fear.', [
    ['left', 'leaves', 'leaving', 'had leave', 'The story is in the simple past.'], ['also', 'either', 'neither', 'yet to', 'It adds a second feeling.'], ['opposite', 'across', 'against to', 'between', '“Opposite him” needs no extra preposition.'], ['about', 'for', 'at', 'upon to', 'We tell stories about something.'], ['forgotten', 'forgot', 'forget', 'forgetting', '“Had” takes the past participle.']]),
]) { CLOZE.push(EN.length); EN.push(...c); }
const BANK = { G: GA, E: EN };
