# -*- coding: utf-8 -*-
"""
SuperGoal 1 — Term 1 (Part 1: Units 1–8 + Expansions 1–4 & 5–8)
الصف الأول المتوسط — الفصل الدراسي الأول
"""

TERM1_CHAPTERS = [
    {
        "id": "eng-g1m-t1-c1",
        "number": "Units 1–4",
        "title": "Greetings, Dates, Things & Countries (التحيات والتواريخ والأشياء والدول)",
        "pages": "Pages 2–39",
        "lessons_count": 9,
        "status": "completed",
        "badge": "Complete (Units 1–4 + Expansion)",
        "lessons": [
            {"id": "eng-g1m-t1-u1-l1", "number": "U1-A", "title": "Unit 1: Good Morning! — Greetings & Introductions", "pages": "pp. 2–3, 6", "status": "completed"},
            {"id": "eng-g1m-t1-u1-l2", "number": "U1-B", "title": "Unit 1: Grammar & Reading — Verb Be, Possessives (my/your/his/her) & A New Student!", "pages": "pp. 4–5, 7–9", "status": "completed"},
            {"id": "eng-g1m-t1-u2-l1", "number": "U2-A", "title": "Unit 2: What Day Is Today? — Days, Months, Numbers & Ordinal Numbers", "pages": "pp. 10–11, 14", "status": "completed"},
            {"id": "eng-g1m-t1-u2-l2", "number": "U2-B", "title": "Unit 2: Grammar & Reading — Possessives (our/your/their), What/When/How old & Prepositions (in/on)", "pages": "pp. 12–13, 15–17", "status": "completed"},
            {"id": "eng-g1m-t1-u3-l1", "number": "U3-A", "title": "Unit 3: What's That? — Museum Items, Commands & Classroom Instructions", "pages": "pp. 18–19, 22", "status": "completed"},
            {"id": "eng-g1m-t1-u3-l2", "number": "U3-B", "title": "Unit 3: Grammar & Reading — Demonstratives (this/that/these/those), Imperatives & Articles (a/an/the)", "pages": "pp. 20–21, 23–25", "status": "completed"},
            {"id": "eng-g1m-t1-u4-l1", "number": "U4-A", "title": "Unit 4: Around the World — Countries, Nationalities & Contact Info", "pages": "pp. 26–27, 30", "status": "completed"},
            {"id": "eng-g1m-t1-u4-l2", "number": "U4-B", "title": "Unit 4: Grammar & Reading — Verb Be Questions, Where/From & Can/Will Requests (Lapland)", "pages": "pp. 28–29, 31–33", "status": "completed"},
            {"id": "eng-g1m-t1-exp1", "number": "EXP 1–4", "title": "Expansion Units 1–4: Language Review & Assessment", "pages": "pp. 34–39", "status": "completed", "lessonType": "chapter-test", "isAssessment": True},
        ],
    },
    {
        "id": "eng-g1m-t1-c2",
        "number": "Units 5–8",
        "title": "Families, Houses, Neighborhoods & Ongoing Actions (العائلة والمنزل والحي والمضارع المستمر)",
        "pages": "Pages 40–77",
        "lessons_count": 9,
        "status": "completed",
        "badge": "Complete (Units 5–8 + Expansion)",
        "lessons": [
            {"id": "eng-g1m-t1-u5-l1", "number": "U5-A", "title": "Unit 5: Families, Families — Family Members & Relationships", "pages": "pp. 40–41, 44", "status": "completed"},
            {"id": "eng-g1m-t1-u5-l2", "number": "U5-B", "title": "Unit 5: Grammar & Reading — Verb Have, Possessive 's, How many/Who & Irregular Plurals", "pages": "pp. 42–43, 45–47", "status": "completed"},
            {"id": "eng-g1m-t1-u6-l1", "number": "U6-A", "title": "Unit 6: Is There a View? — Rooms, Furniture & House Features", "pages": "pp. 48–49, 52", "status": "completed"},
            {"id": "eng-g1m-t1-u6-l2", "number": "U6-B", "title": "Unit 6: Grammar & Reading — There is/There are, Prepositions of Place & Conjunctions (and/but/or)", "pages": "pp. 50–51, 53–55", "status": "completed"},
            {"id": "eng-g1m-t1-u7-l1", "number": "U7-A", "title": "Unit 7: Where Do You Live? — City Places & Giving Directions", "pages": "pp. 56–57, 60", "status": "completed"},
            {"id": "eng-g1m-t1-u7-l2", "number": "U7-B", "title": "Unit 7: Grammar & Reading — Live + Prepositions, Place Prepositions & Comparatives/Superlatives", "pages": "pp. 58–59, 61–63", "status": "completed"},
            {"id": "eng-g1m-t1-u8-l1", "number": "U8-A", "title": "Unit 8: What Are You Doing? — Everyday Activities & Hangouts", "pages": "pp. 64–65, 68", "status": "completed"},
            {"id": "eng-g1m-t1-u8-l2", "number": "U8-B", "title": "Unit 8: Grammar & Reading — Present Progressive Tense & Would like (to)", "pages": "pp. 66–67, 69–71", "status": "completed"},
            {"id": "eng-g1m-t1-exp2", "number": "EXP 5–8", "title": "Expansion Units 5–8: Language Review & Assessment", "pages": "pp. 72–77", "status": "completed", "lessonType": "chapter-test", "isAssessment": True},
        ],
    },
]

TERM1_RAW_LESSONS = [
    {
        "id": "eng-g1m-t1-u1-l1",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U1-A",
        "title": "Unit 1: Good Morning! — Greetings & Introductions",
        "pages": "pp. 2–3, 6",
        "lesson_idea": "Use formal and informal English greetings, farewells, titles (Mr., Mrs., Miss, Ms.), and polite expressions to introduce yourself and others.",
        "vocabulary": ["Good morning / afternoon / evening", "Goodbye / Take care / See you later", "Nice to meet you", "Mr. / Mrs. / Miss / Ms.", "first name / last name", "classmate / principal"],
        "objectives": [
            "Greet people appropriately at different times of the day (Good morning, Good afternoon, Good evening) and say goodbye.",
            "Introduce oneself and introduce friends or classmates using 'This is... / Nice to meet you.'",
            "Use social titles (Mr., Mrs., Miss, Ms.) accurately with family/last names.",
            "Respond naturally to 'How are you?' and 'How's it going?' in daily conversations."
        ],
        "plan_5es": {
            "engage": "Display clock times (7:00 AM, 1:00 PM, 7:00 PM, 9:00 PM) and ask students which greeting or farewell matches each time in English.",
            "explore": "Students read and role-play the dialogues on pp. 2–3 in pairs, circling 'hello' greetings and underlining 'goodbye' expressions.",
            "explain": "Clarify the difference between formal greetings (Good morning, Mr. Porter) and informal greetings (Hi! How's it going?), and explain titles: Mr. (man), Mrs. (married woman), Miss (single woman), Ms. (married or single woman) used with last names.",
            "elaborate": "Practice the airport conversation (Carlos & Rick, p. 6) and perform 3-person classmate introductions ('Asma, this is my friend Hanan').",
            "evaluate": "Quick oral and written check matching greetings and introductions with their correct responses."
        },
        "summary": {
            "concept": "Unit 1A introduces essential social functions in English: greeting people by time of day, asking how someone is, saying goodbye, using polite titles, and introducing yourself and others.",
            "methods": [
                "Greetings by time: Good morning (AM), Good afternoon (12:00–5:00 PM), Good evening (after 6:00 PM). Note: 'Good night' is used to say goodbye at night, NOT as a hello greeting.",
                "Introductions: 'Hi, I'm [Name]. What's your name?' -> 'Nice to meet you.' -> 'Nice to meet you, too.' Introducing a third person: 'Omar, this is my friend, Ahmed.'",
                "Titles with Last Names: Use Mr. (any man), Mrs. (married woman), Miss (single woman), and Ms. (single or married woman) before last names or full names (e.g., Hello, Ms. Jones — NOT Hello, Ms. Karen)."
            ],
            "golden_rule": "Use 'Good night' only when leaving or going to bed; and in greetings, use titles (Mr., Mrs., Miss, Ms.) with the LAST name (e.g., Mr. Albadri).",
            "solved_example": "Complete the dialogue:\nA: Hi, Ali. How's it going?\nB: Fine, thanks. Ali, this is my friend, Badr.\nA: Nice to meet you, Badr.\nC: Nice to meet you, too!"
        },
        "worksheet": [
            ("1) Match each situation with the best English expression: (a) Meeting at 8:00 AM, (b) Going to bed at 10:00 PM, (c) Meeting a new classmate.", "(a) Good morning.\n(b) Good night.\n(c) Nice to meet you."),
            ("2) Explain the difference between 'Mrs.', 'Miss', and 'Ms.'.", "• Mrs. is used for a married woman.\n• Miss is used for a single (unmarried) woman.\n• Ms. can be used for either a married or a single woman."),
            ("3) Correct the mistake: 'Hello, Mr. George.' (His full name is George Porter).", "Correct: 'Hello, Mr. Porter.' (In greetings, titles like Mr. are used with the last name, not the first name alone).")
        ],
        "mcq": [
            ("What do you say when you meet your teacher at 7:30 AM?", ["Good night", "Good morning", "Goodbye", "See you later"], 1, "سهل", "At 7:30 AM (in the morning), the correct greeting is 'Good morning.'"),
            ("A: 'Nice to meet you, Ahmed.'  B: '_______________'", ["Nice to meet you, too.", "I'm sorry.", "Goodbye.", "Not at all."], 0, "سهل", "The standard polite reply to 'Nice to meet you' is 'Nice to meet you, too.'"),
            ("Which expression is used to say GOODBYE (not hello)?", ["How's it going?", "Good afternoon.", "Take care.", "Hi, Danny."], 2, "سهل", "'Take care', 'Bye', 'See you later', and 'Good night' are farewells."),
            ("In the sentence 'Michael's friends call him Mike', 'Mike' is his:", ["last name", "nickname", "title", "city"], 1, "سهل", "When someone says 'My friends call me Mike', Mike is a short name/nickname."),
            ("Which title is used ONLY for a single (unmarried) woman?", ["Mr.", "Mrs.", "Miss", "Dr."], 2, "متوسط", "'Miss' is used for a single woman, 'Mrs.' for a married woman, and 'Ms.' for both."),
            ("How do you properly greet Karen Jones using a title?", ["Hello, Ms. Karen.", "Hello, Ms. Jones.", "Hello, Jones Ms.", "Hello, Mr. Jones."], 1, "متوسط", "Titles are used with the last name (Ms. Jones) or full name, never with the first name alone.")
        ],
        "tf": [
            ("'Good night' is a way to say goodbye in the evening or before sleeping.", True, "سهل", "'Good evening' means hello at night, while 'Good night' means goodbye."),
            ("To introduce your friend Hanan to Asma, you say: 'Asma, this is my friend, Hanan.'", True, "سهل", "We use 'This is...' when introducing one person to another.")
        ],
        "essay": [
            ("Write a short 4-line conversation introducing yourself to a new student at your school.", "A: Hi! My name is Sami. What's your name?\nB: Hello, Sami. My name is Fahad.\nA: Are you a new student here?\nB: Yes, today is my first day. Nice to meet you!", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u1-l2",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U1-B",
        "title": "Unit 1: Grammar & Reading — Verb Be, Possessives (my/your/his/her) & A New Student!",
        "pages": "pp. 4–5, 7–9",
        "lesson_idea": "Master singular and plural forms of the verb 'be' (am, is, are), contractions, singular possessive adjectives (my, your, his, her), and punctuation rules in welcoming a new student.",
        "vocabulary": ["I'm / You're / He's / She's", "We're / They're", "my / your / his / her", "contraction", "capital letter", "question mark"],
        "objectives": [
            "Conjugate the verb 'be' (am, is, are) correctly with singular and plural subjects and use contractions.",
            "Form Yes/No and Wh- questions with 'be' by inverting the subject and verb (e.g., Are you a new student? Where is Farah from?).",
            "Use singular possessive adjectives (my, your, his, her) accurately before nouns.",
            "Read 'A New Student!' (Ali & Ahmed from Abha) for comprehension and apply capitalization and punctuation rules."
        ],
        "plan_5es": {
            "engage": "Write on the board: 'I ___ a student. Mr. Albadri ___ the principal. Matt and Ben ___ classmates.' Ask students to fill in am, is, or are.",
            "explore": "Analyze the Grammar chart on p. 4 to discover how full forms become contractions with an apostrophe (I am -> I'm, He is -> He's, They are -> They're) and how my/your/his/her match subjects.",
            "explain": "Teach the rules: I -> am (my), You -> are (your), He -> is (his), She -> is (her), We/You/They -> are. Show subject-verb inversion in questions (She is a teacher -> Is she a teacher?) and Writing Corner rules (capital letters, periods, question marks).",
            "elaborate": "Read 'A New Student!' (p. 7) about Ahmed moving from Abha to Riyadh and complete the missing questions in Writing p. 8.",
            "evaluate": "Short grammar and reading quiz testing verb 'be', my/your/his/her, and punctuation."
        },
        "summary": {
            "concept": "The verb 'be' has three present forms: 'am' (with I), 'is' (with he, she, it, or singular nouns), and 'are' (with you, we, they, or plural nouns). Singular possessive adjectives (my, your, his, her) show ownership and always come before a noun.",
            "methods": [
                "Verb 'be' & Contractions: I am = I'm | You are = You're | He is = He's | She is = She's | We are = We're | They are = They're.",
                "Possessive Adjectives (Singular): I -> my (My name is Aisha) | You -> your (What's your name?) | He -> his (His name is Luke) | She -> her (Her name is Debbie).",
                "Questions & Punctuation: Invert verb 'be' and subject in questions (Is Rana a teacher? Where are you from?). Begin every sentence with a capital letter, end statements with a period (.), and end questions with a question mark (?)."
            ],
            "golden_rule": "Don't confuse contractions with possessives: 'You're' means 'You are', while 'your' shows possession (Your friend); 'He's' = 'He is', while 'his' = belonging to him.",
            "solved_example": "Complete the sentences:\n1) Mr. Albadri [is] the principal. [His] name is well known.\n2) Matt and Ben [are] classmates.\n3) She is my neighbor. [Her] name is Debbie."
        },
        "worksheet": [
            ("1) Complete with am, is, or are:\na) I ___ a student.\nb) ___ Rana Atwan a teacher?\nc) Mr. and Mrs. Johnson ___ married.", "a) am\nb) Is\nc) are"),
            ("2) Fill in the correct possessive adjective (my, your, his, her):\na) He's the director. ___ name is Mr. Hariri.\nb) She is my teacher. ___ name is Miss Amal.", "a) His\nb) Her"),
            ("3) Write questions for these answers:\na) My name is Farah.\nb) I'm from Dammam.", "a) What is your name? (What's your name?)\nb) Where are you from?")
        ],
        "mcq": [
            ("Mr. Albadri _______ the school principal.", ["am", "is", "are", "be"], 1, "سهل", "'Mr. Albadri' is singular (he), so we use 'is'."),
            ("Matt and Ben _______ classmates.", ["am", "is", "are", "his"], 2, "سهل", "'Matt and Ben' is a plural subject (they), so we use 'are'."),
            ("He is my English teacher. _______ name is Mr. Farhat.", ["Her", "His", "My", "Your"], 1, "سهل", "For a male singular owner (He), the possessive adjective is 'His'."),
            ("A: What's _______ name?  B: Her name is Debbie.", ["his", "her", "my", "they"], 1, "سهل", "The answer says 'Her name is Debbie', so the question asks 'What's her name?'"),
            ("In the reading 'A New Student!' (p. 7), where is Ahmed from?", ["Jeddah", "Dammam", "Abha", "Tabuk"], 2, "سهل", "In the dialogue on p. 7, Ahmed says: 'I'm from Abha' and welcomes to Riyadh."),
            ("Which question has the correct word order and punctuation?", ["she is a new student.", "Is she a new student?", "Is she a new student.", "is she a new student?"], 1, "متوسط", "Questions begin with a capital letter, invert 'Is + she', and end with a question mark (?).")
        ],
        "tf": [
            ("The contraction of 'They are' is 'They're'.", True, "سهل", "They + are = They're with an apostrophe replacing 'a'."),
            ("Every declarative statement in English ends with a question mark (?).", False, "سهل", "Statements end with a period (.), while questions end with a question mark (?).")
        ],
        "essay": [
            ("Rewrite the following sentences with correct capital letters and punctuation:\n1) where is farah from\n2) she is from dammam", "1) Where is Farah from?\n2) She is from Dammam.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u2-l1",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U2-A",
        "title": "Unit 2: What Day Is Today? — Days, Months, Numbers & Ordinal Numbers",
        "pages": "pp. 10–11, 14",
        "lesson_idea": "Use days of the week, months of the year, cardinal numbers (1–1,000), and ordinal numbers (1st–1,000th) to talk about dates, birthdays, and ages.",
        "vocabulary": ["Sunday – Saturday", "January – December", "first (1st) / second (2nd) / third (3rd)", "twelfth (12th) / twentieth (20th)", "age / date", "cute / favorite"],
        "objectives": [
            "Name and spell the seven days of the week and twelve months of the year with capital initial letters.",
            "Count and use cardinal numbers from 1 to 1,000 in context.",
            "Form and use ordinal numbers (first, second, third, fourth, fifth, ninth, twelfth, twentieth...) for dates and order.",
            "Follow and give common classroom instructions politely."
        ],
        "plan_5es": {
            "engage": "Point to a classroom calendar and ask: 'What day is today? What month is it? What is today's date?'",
            "explore": "Students examine the calendar, numbers 1–1,000, and ordinal numbers chart on pp. 10–11, noticing spelling changes in 1st, 2nd, 3rd, 5th, 9th, 12th, and 20th.",
            "explain": "Highlight capitalization of all days and months in English, and explain how cardinal numbers express quantity/age (I am 13 years old) while ordinal numbers express dates and rank (May 2nd / the first day).",
            "elaborate": "Pair practice asking and answering about favorite days, current dates, and ages of family members or pets.",
            "evaluate": "Quick spelling and conversion check between cardinal numbers (5, 12, 21) and ordinal numbers (fifth, twelfth, twenty-first)."
        },
        "summary": {
            "concept": "Unit 2A equips learners with calendar vocabulary (days and months) and both cardinal numbers (one, two, three...) for counting/age and ordinal numbers (first, second, third...) for dates and sequence.",
            "methods": [
                "Days & Months Capitalization: Days (Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday) and Months (January to December) ALWAYS start with a capital letter.",
                "Key Irregular Ordinal Spellings: 1st = first, 2nd = second, 3rd = third, 5th = fifth (ve -> f), 8th = eighth (only one t), 9th = ninth (drop e), 12th = twelfth (ve -> f), 20th = twentieth (y -> ie + th), 21st = twenty-first."
            ],
            "golden_rule": "Use cardinal numbers for AGE ('He is twelve') and ordinal numbers for DATES and ORDER ('Today is October fifth / 5th'). Always capitalize days and months!",
            "solved_example": "Write the dates in words:\n• 3/1 -> January third (1st month, 3rd day) or March first depending on format; in SuperGoal American format: May 21st = May twenty-first."
        },
        "worksheet": [
            ("1) Write the ordinal number in words for: 1st, 2nd, 3rd, 5th, 12th, 20th.", "1st: first | 2nd: second | 3rd: third | 5th: fifth | 12th: twelfth | 20th: twentieth."),
            ("2) What day comes after Tuesday? And what month comes before October?", "• Wednesday comes after Tuesday.\n• September comes before October."),
            ("3) Why are 'monday' and 'april' written incorrectly?", "Because days of the week and months of the year in English must always begin with a capital letter: Monday, April.")
        ],
        "mcq": [
            ("What day comes directly after Wednesday?", ["Tuesday", "Thursday", "Friday", "Monday"], 1, "سهل", "The order of days is: Sunday, Monday, Tuesday, Wednesday, Thursday, Friday, Saturday."),
            ("Which month is the ninth (9th) month of the year?", ["August", "September", "October", "November"], 1, "سهل", "September is the 9th month of the calendar year."),
            ("What is the correct spelling of the ordinal number '12th'?", ["twelveth", "twelfth", "twelth", "twentyth"], 1, "متوسط", "In 'twelve', 've' changes to 'f' before '-th': twelfth."),
            ("Today is April _______ (21st).", ["twenty-one", "twenty-first", "twentieth-one", "twenty-oneth"], 1, "متوسط", "For compound ordinals like 21st, only the last word becomes ordinal: twenty-first."),
            ("What is the sixth month of the year?", ["May", "June", "July", "April"], 1, "سهل", "January (1), February (2), March (3), April (4), May (5), June (6)."),
            ("Which word has the correct capitalization?", ["wednesday", "october", "Thursday", "january"], 2, "سهل", "Days of the week and months must start with a capital letter: Thursday.")
        ],
        "tf": [
            ("The ordinal form of 'five' (5) is 'fifth'.", True, "سهل", "Five changes to fifth (5th)."),
            ("In English, months of the year are written with a lowercase first letter inside a sentence.", False, "سهل", "Days and months are proper nouns and are ALWAYS capitalized anywhere in a sentence.")
        ],
        "essay": [
            ("Answer in complete English sentences:\n1) What day is today?\n2) What is your favorite day of the week, and why?", "1) Today is Sunday.\n2) My favorite day of the week is Friday because I visit my family and relax.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u2-l2",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U2-B",
        "title": "Unit 2: Grammar & Reading — Possessives (our/your/their), What/When/How old & Prepositions (in/on)",
        "pages": "pp. 12–13, 15–17",
        "lesson_idea": "Use plural possessive adjectives (our, your, their), question words (What, When, How old), and time prepositions (in, on) with months, days, and exact dates.",
        "vocabulary": ["our / your / their", "What / When / How old", "in + month", "on + day / exact date", "life span", "form / personal information"],
        "objectives": [
            "Use plural possessive adjectives (our, your, their) correctly to match we, you, and they.",
            "Ask and answer information questions using What, When, and How old.",
            "Distinguish accurately between prepositions 'in' (for months) and 'on' (for days of the week and specific dates).",
            "Read 'How Old Are They?' about animal ages/life spans and fill out a personal information form."
        ],
        "plan_5es": {
            "engage": "Compare two sentences on the board: 'My final test is IN May.' vs. 'My final test is ON May 15th / ON Monday.' Ask students why one uses 'in' and the other 'on'.",
            "explore": "Examine the Grammar charts on p. 12 covering plural possessives (our, your, their), question words (What, When, How old), and prepositions (in / on).",
            "explain": "Formulate clear rules: We -> our, You (plural) -> your, They -> their; 'How old + be + subject?' asks about age (answered with verb 'be', NOT 'have'); use 'in' with months alone (in September) and 'on' with days (on Sunday) and full dates (on September 23rd).",
            "elaborate": "Read 'How Old Are They?' (p. 15) comparing human and animal ages, and complete a personal information registration form (first name, middle name, last name, age, date of birth).",
            "evaluate": "Targeted practice choosing between our/their, What/When/How old, and in/on."
        },
        "summary": {
            "concept": "Unit 2B completes possessive adjectives with plural forms (our, your, their), introduces Wh- questions for dates and ages (What, When, How old), and establishes the preposition rule for 'in' versus 'on' with calendar expressions.",
            "methods": [
                "Plural Possessive Adjectives: We -> our (Our vacation is in May) | You -> your (Your names are...) | They -> their (Their names are Adel andami).",
                "Question Words: 'What day is today?' / 'When is the final test?' / 'How old are they? — They're six months old.'",
                "Prepositions with Dates: Use IN + month (in January, in June). Use ON + day of the week (on Monday) AND ON + month with a date (on January 10th, on September 23rd)."
            ],
            "golden_rule": "Month alone = IN (in April). Day or Month + Day = ON (on Tuesday, on April 14th). And express age with BE ('I am 13 years old'), never 'have'!",
            "solved_example": "Fill in the blanks:\n1) Saudi National Day is [in] September. It is [on] September 23rd.\n2) [How old] are your brothers? [Their] ages are 10 and 12."
        },
        "worksheet": [
            ("1) Fill in 'in' or 'on':\na) School starts ___ August.\nb) The English test is ___ Monday.\nc) My birthday is ___ March 12th.", "a) in (month only)\nb) on (day of the week)\nc) on (specific date)"),
            ("2) Complete with our, your, or their:\na) We are brothers. ___ last name is Al-Harbi.\nb) They are twins. ___ names are Hassan and Hussein.", "a) Our\nb) Their"),
            ("3) Choose the right question word (What / When / How old):\na) _______ is your little sister? — She's four.\nb) _______ is the school assembly? — It's on Sunday.", "a) How old\nb) When")
        ],
        "mcq": [
            ("Our final English exam is _______ June.", ["on", "in", "at", "from"], 1, "سهل", "We use the preposition 'in' before a month without a specific day."),
            ("Saudi National Day is _______ September 23rd.", ["in", "on", "at", "under"], 1, "متوسط", "When a specific date (month + ordinal day) is given, we use 'on'."),
            ("We are in Class 1A. _______ teacher is Mr. Salman.", ["Their", "Our", "His", "Her"], 1, "سهل", "The subject is 'We', so the matching plural possessive adjective is 'Our'."),
            ("A: _______ are the twin boys?  B: They are twelve years old.", ["When", "Where", "How old", "What day"], 2, "سهل", "'How old' is used to ask about age."),
            ("They are my cousins. _______ names are Noura and Maha.", ["Our", "Your", "Their", "Her"], 2, "سهل", "For a plural third-person owner (They), we use 'Their'."),
            ("A: _______ is your vacation?  B: It's on Thursday.", ["How old", "When", "Who", "What's"], 1, "سهل", "'When' asks about time, days, or dates.")
        ],
        "tf": [
            ("We use 'on' before days of the week, such as 'on Sunday' and 'on Friday'.", True, "سهل", "'On' is always used with days of the week."),
            ("In English, it is grammatically correct to say 'I have thirteen years old.'", False, "متوسط", "In English we use the verb 'be' for age: 'I am thirteen years old.'")
        ],
        "essay": [
            ("Complete a mini personal profile in 3 sentences stating your full name, your age, and the month you were born.", "My full name is Khalid Abdullah Al-Otaibi. I am thirteen years old. My birthday is in November.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u3-l1",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U3-A",
        "title": "Unit 3: What's That? — Museum Items, Commands & Classroom Instructions",
        "pages": "pp. 18–19, 22",
        "lesson_idea": "Identify everyday objects and museum exhibits (fossils, dinosaurs, meteors, souvenirs), ask for object names, and understand museum/classroom commands.",
        "vocabulary": ["museum / guide / gift shop", "dinosaur / fossil / skeleton / meteor", "souvenir / key chain / tote bag / poster", "calculator / headphones / watch / camera", "enormous / famous", "check out / touch / follow"],
        "objectives": [
            "Name common everyday objects, gift shop souvenirs, and science museum exhibits accurately.",
            "Ask for the identification of singular and plural objects ('What's this/that?', 'What are these/those?').",
            "Distinguish between voiced /ð/ (this, that, these, those) and unvoiced /θ/ (three, thanks, museum thing) in pronunciation.",
            "Understand polite signs and tour guide instructions in public places like museums."
        ],
        "plan_5es": {
            "engage": "Show pictures of a dinosaur skeleton, a meteor, headphones, and a key chain; ask students: 'Where can you see these things? What's that?'",
            "explore": "Explore the museum tour and gift shop scenes on pp. 18–19, listing exhibits vs. souvenirs and checking comprehension questions.",
            "explain": "Present vocabulary for museum exhibits (dinosaur, skeleton, fossil, meteor, diamond, sculpture, painting) and everyday/gift items (calculator, watch, camera, key chain, tote bag, poster), plus pronunciation of voiced /ð/ vs. unvoiced /θ/.",
            "elaborate": "Role-play the gift shop conversation (p. 22) choosing souvenirs and asking about prices/items.",
            "evaluate": "Vocabulary matching quiz on museum objects, adjectives (enormous, famous), and polite commands."
        },
        "summary": {
            "concept": "Unit 3A builds vocabulary around everyday possessions, science/art museum exhibits, and gift shop souvenirs while practicing how to ask for the names of unfamiliar items.",
            "methods": [
                "Museum Vocabulary: museum (متحف), guide (مرشد), dinosaur (ديناصور), skeleton (هيكل عظمي), fossil (أحفورة), meteor (نيزك), sculpture (منحوتة), reproduction (نسخة مقلدة).",
                "Everyday & Gift Shop Items: key chain (ميدالية مفاتيح), tote bag (حقيبة قماشية), poster (ملصق), headphones (سماعات رأس), calculator (آلة حاسبة), watch (ساعة يد).",
                "Pronunciation: Voiced 'th' /ð/ in (this, that, these, those, the); Unvoiced 'th' /θ/ in (thanks, three, thirteenth)."
            ],
            "golden_rule": "Use 'What's this/that?' for ONE item (answered with 'It's a/an...'), and 'What are these/those?' for TWO OR MORE items (answered with 'They're...').",
            "solved_example": "Identify the word from its clue:\n• An very big dinosaur bone display in a museum -> An enormous skeleton.\n• Something you buy at a museum gift shop to remember your visit -> A souvenir."
        },
        "worksheet": [
            ("1) Classify these words into (Museum Exhibits) or (Personal/Gift Shop Items): [fossil, key chain, meteor, headphones, dinosaur skeleton, tote bag].", "• Museum Exhibits: fossil, meteor, dinosaur skeleton.\n• Personal/Gift Shop Items: key chain, headphones, tote bag."),
            ("2) What does the adjective 'enormous' mean? Give an example.", "'Enormous' means very, very big (huge). Example: The dinosaur skeleton in the museum is enormous."),
            ("3) Give two words with voiced 'th' /ð/ and two words with unvoiced 'th' /θ/.", "• Voiced /ð/: this, those (that, these).\n• Unvoiced /θ/: thanks, three (tenth).")
        ],
        "mcq": [
            ("You buy a _______ at the museum gift shop to remember your visit.", ["meteor", "souvenir", "principal", "skeleton"], 1, "سهل", "A souvenir (like a key chain, mug, or tote bag) is bought at a gift shop as a keepsake."),
            ("The T-Rex dinosaur skeleton in the science museum is _______. It's very big!", ["cute", "enormous", "single", "small"], 1, "سهل", "'Enormous' means huge or extremely big."),
            ("Which item do you put on your ears to listen to audio?", ["calculator", "headphones", "typewriter", "key chain"], 1, "سهل", "Headphones are worn over the ears to listen to sound."),
            ("A person who shows visitors around a museum and explains the exhibits is a:", ["guide", "classmate", "neighbor", "driver"], 0, "سهل", "A museum/tour guide leads visitors and explains exhibits."),
            ("Which word begins with the voiced 'th' sound /ð/ as in 'this'?", ["three", "thanks", "those", "thirteen"], 2, "متوسط", "Demonstratives (this, that, these, those) begin with the voiced /ð/ sound.")
        ],
        "tf": [
            ("A fossil is the preserved remains or impression of a prehistoric plant or animal in rock.", True, "متوسط", "Fossils are ancient remains displayed in natural history and science museums."),
            ("A calculator is used for taking photographs.", False, "سهل", "A camera is used for taking photographs; a calculator is used for math calculations.")
        ],
        "essay": [
            ("Name three things you can see in a science museum and write one sentence about one of them.", "You can see a dinosaur skeleton, fossils, and a meteor. The dinosaur skeleton is enormous and famous.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u3-l2",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U3-B",
        "title": "Unit 3: Grammar & Reading — Demonstratives (this/that/these/those), Imperatives & Articles (a/an/the)",
        "pages": "pp. 20–21, 23–25",
        "lesson_idea": "Master demonstrative pronouns (this, that, these, those), affirmative and negative imperatives, and indefinite/definite articles (a, an, the).",
        "vocabulary": ["this / that / these / those", "Don't + base verb", "Please + base verb", "indefinite articles (a / an)", "definite article (the)", "Museum of Science"],
        "objectives": [
            "Choose accurately among this (singular near), that (singular far), these (plural near), and those (plural far).",
            "Form affirmative imperatives (Sit down. / Please follow me.) and negative imperatives (Don't touch. / Please don't take photos.).",
            "Apply article rules: 'a' before consonant sounds, 'an' before vowel sounds (a, e, i, o, u) for singular nouns, and 'the' for specific singular or plural nouns.",
            "Read 'Museum of Science' (p. 23) and write descriptions of museum exhibits."
        ],
        "plan_5es": {
            "engage": "Hold one pen in your hand ('This is a pen') and point to one clock across the room ('That is a clock'); repeat with two pens ('These') and two windows ('Those').",
            "explore": "Analyze the three grammar boxes on p. 20: Demonstratives, Imperatives for commands/instructions, and Articles a/an/the.",
            "explain": "Teach the rules: 1) Near: this (1) / these (2+); Far: that (1) / those (2+). 2) Imperatives start with the base verb (Open your book) or 'Don't + base verb' for negative rules (Don't touch the exhibits), made polite with 'Please'. 3) Use 'an' before vowel sounds (an airplane, an egg, an enormous dinosaur) and 'a' before consonant sounds (a car, a fossil); use 'the' for specific items ('the sun', or something already mentioned).",
            "elaborate": "Read 'Museum of Science' (p. 23) and design a set of polite museum or classroom rules using imperatives.",
            "evaluate": "Comprehensive grammar quiz on demonstratives, imperatives, and a/an/the."
        },
        "summary": {
            "concept": "Unit 3B covers three core English grammar structures: pointing to objects by number and distance (demonstratives), giving positive and negative instructions (imperatives), and marking nouns with articles (a, an, the).",
            "methods": [
                "Demonstrative Pronouns: THIS = singular near | THAT = singular far | THESE = plural near | THOSE = plural far.",
                "Imperatives: Affirmative = Base Verb ('Please pay attention.' / 'Sit down.'). Negative = Don't + Base Verb ('Don't touch!' / 'Please don't take photographs.').",
                "Articles (a / an / the): 'a' + singular noun starting with a consonant sound (a lamp, a toy); 'an' + singular noun starting with a vowel sound a, e, i, o, u (an airplane, an egg, an old car). Never use a/an with plural nouns! 'the' is used before specific singular or plural nouns (the earth, the museum guide)."
            ],
            "golden_rule": "Match number + distance for demonstratives (this/these = near, that/those = far); use 'Don't + base verb' for negative commands; and never put 'a' or 'an' before a plural noun!",
            "solved_example": "Choose the correct words:\n1) Look over there! What are [those] things? (far + plural)\n2) [Don't] touch [the] painting, please! It is [an] old masterpiece."
        },
        "worksheet": [
            ("1) Fill in 'this', 'that', 'these', or 'those':\na) ___ is my watch right here on my wrist.\nb) ___ are airplanes high up in the sky.", "a) This (singular + near)\nb) Those (plural + far)"),
            ("2) Fill in 'a', 'an', or 'the':\na) It is ___ enormous dinosaur.\nb) This is ___ calculator.\nc) Look at ___ moon in the sky.", "a) an (starts with vowel sound 'e')\nb) a (starts with consonant sound 'c')\nc) the (unique specific noun)"),
            ("3) Change these into negative imperatives:\na) Touch the skeleton.\nb) Take photographs here.", "a) Don't touch the skeleton. (or: Please don't touch the skeleton.)\nb) Don't take photographs here.")
        ],
        "mcq": [
            ("Look at _______ paintings over there on the far wall!", ["this", "that", "these", "those"], 3, "سهل", "'Paintings' is plural and 'over there' shows distance (far), so we use 'those'."),
            ("_______ touch the museum exhibits, please!", ["Not", "No", "Don't", "Doesn't"], 2, "سهل", "Negative imperatives are formed with 'Don't + base verb'."),
            ("That is _______ airplane.", ["a", "an", "these", "those"], 1, "سهل", "'Airplane' is singular and begins with a vowel sound, so we use 'an'."),
            ("Here in my hand, _______ are my new keys.", ["this", "that", "these", "those"], 2, "متوسط", "'Keys' is plural and 'here in my hand' is near, so we use 'these'."),
            ("It is _______ famous sculpture in _______ Louvre Museum.", ["a / the", "an / a", "a / an", "an / the"], 0, "متوسط", "'famous' starts with consonant /f/ -> 'a famous sculpture'; 'Louvre Museum' is specific -> 'the'."),
            ("Which imperative sentence is grammatically CORRECT?", ["Please to sit down.", "Don't talking in class.", "Please open your books to page 20.", "Not touch that!"], 2, "متوسط", "Imperatives use the base form of the verb: 'Please open your books...'")
        ],
        "tf": [
            ("We use 'an' before singular nouns or adjectives beginning with a vowel sound (a, e, i, o, u), like 'an egg'.", True, "سهل", "'an' is used before vowel sounds."),
            ("We can use 'a' or 'an' directly before plural nouns, such as 'a fossils'.", False, "سهل", "Indefinite articles 'a' and 'an' mean 'one' and are used ONLY with singular countable nouns.")
        ],
        "essay": [
            ("Write three classroom or museum rules using affirmative and negative imperatives.", "1) Please listen carefully to the teacher.\n2) Don't touch the museum fossils.\n3) Please turn off your cell phone.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u4-l1",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U4-A",
        "title": "Unit 4: Around the World — Countries, Nationalities & Contact Info",
        "pages": "pp. 26–27, 30",
        "lesson_idea": "Talk about countries, capitals, and nationalities around the world, and exchange personal contact details (telephone numbers, emails, and street addresses).",
        "vocabulary": ["country / nationality / capital", "Saudi Arabia -> Saudi", "Jordan -> Jordanian / Egypt -> Egyptian", "Oman -> Omani / Britain -> British / France -> French", "email address (@ = at, . = dot)", "area code / cell number / street / avenue", "on business / on vacation"],
        "objectives": [
            "Match major countries with their capital cities and nationality adjectives (all capitalized).",
            "Read and say telephone numbers, email addresses (@ = at, . = dot, _ = underscore), and street addresses accurately.",
            "Use common travel expressions ('on business', 'on vacation', 'Excuse me', 'How about you?').",
            "Listen for and record specific contact details for a class directory."
        ],
        "plan_5es": {
            "engage": "Display a world map highlighting Riyadh, Cairo, Amman, London, Paris, Tokyo, and Brasília, and ask: 'Where are you from? What's your nationality?'",
            "explore": "Study the countries, capitals, and nationalities on pp. 26–27, grouping nationalities by their suffixes (-i, -ian/-an, -ish, -ese, irregular).",
            "explain": "Demonstrate nationality patterns (Saudi Arabia -> Saudi, Oman -> Omani; Egypt -> Egyptian, Brazil -> Brazilian, Syria -> Syrian; Britain -> British, Spain -> Spanish; China -> Chinese, Japan -> Japanese; France -> French, United States -> American) and teach how to read emails (ali@mail.com -> 'ali at mail dot com') and idioms 'on business' vs. 'on vacation'.",
            "elaborate": "Practice the conversation on p. 30 exchanging phone numbers, emails, and reason for visiting (on business or on vacation).",
            "evaluate": "Quiz on country-nationality pairs, capitals, and reading email/address formats."
        },
        "summary": {
            "concept": "Unit 4A develops global awareness by teaching names of countries, capitals, and nationalities, along with practical communication of addresses, phone numbers, and emails.",
            "methods": [
                "Country -> Nationality Patterns: Saudi Arabia -> Saudi | Oman -> Omani | Kuwait -> Kuwaiti | Jordan -> Jordanian | Egypt -> Egyptian | Canada -> Canadian | Mexico -> Mexican | United States -> American | Britain/UK -> British | Spain -> Spanish | Turkey -> Turkish | China -> Chinese | Japan -> Japanese | France -> French.",
                "Reading Contact Info: In phone numbers, '0' is often read 'oh' or 'zero'. In emails, '@' is read 'at' and '.' is read 'dot'.",
                "Useful Idioms: 'on vacation' (في إجازة/سياحة) vs. 'on business' (في رحلة عمل)."
            ],
            "golden_rule": "In English, BOTH country names AND nationality words MUST begin with a capital letter (e.g., Saudi Arabia -> Saudi, France -> French).",
            "solved_example": "Complete the profile:\n• Country: Saudi Arabia | Capital: Riyadh | Nationality: Saudi.\n• Email: fadi_7@school.edu.sa -> read as: 'fadi underscore seven at school dot edu dot s-a'."
        },
        "worksheet": [
            ("1) Write the nationality for each country: (a) Saudi Arabia, (b) Egypt, (c) Britain, (d) Japan, (e) France.", "(a) Saudi | (b) Egyptian | (c) British | (d) Japanese | (e) French."),
            ("2) How do you say the symbols '@' and '.' in an English email address?", "'@' is pronounced 'at', and '.' is pronounced 'dot'."),
            ("3) What is the difference between being somewhere 'on business' and 'on vacation'?", "• 'On business' means traveling for work or a job.\n• 'On vacation' means traveling for rest, tourism, and holidays.")
        ],
        "mcq": [
            ("Adel is from Riyadh, Saudi Arabia. His nationality is _______.", ["Saudi Arabian", "Saudi", "Arabia", "Saudian"], 1, "سهل", "The nationality for Saudi Arabia is 'Saudi'."),
            ("Hiroshi is from Tokyo, Japan. He is _______.", ["Japanian", "Japanish", "Japanese", "Japan"], 2, "سهل", "The nationality for Japan is 'Japanese'."),
            ("In an email address like 'omar@mail.com', how do we pronounce the symbol '@'?", ["dot", "at", "slash", "hash"], 1, "سهل", "In emails, '@' is read 'at' and '.' is read 'dot'."),
            ("Mr. Smith is not here for work; he is visiting Jeddah with his family _______ vacation.", ["in", "at", "on", "from"], 2, "متوسط", "The correct English idiom is 'on vacation' (and 'on business')."),
            ("Paul is from Paris, France. What is his nationality?", ["Francish", "French", "France", "Francese"], 1, "سهل", "People from France are 'French'."),
            ("What is the capital city of Egypt?", ["Amman", "Muscat", "Cairo", "Beirut"], 2, "سهل", "Cairo is the capital of Egypt.")
        ],
        "tf": [
            ("Both country names and nationalities are capitalized in English (e.g., Jordan, Jordanian).", True, "سهل", "Proper nouns and proper adjectives (nationalities/languages) always start with a capital letter."),
            ("A person from the United Kingdom (Britain) has the nationality 'Britianese'.", False, "سهل", "The nationality for Britain / the UK is 'British'.")
        ],
        "essay": [
            ("Write three sentences giving your country, its capital city, and your nationality.", "I am from Saudi Arabia. The capital of my country is Riyadh. I am Saudi.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u4-l2",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "U4-B",
        "title": "Unit 4: Grammar & Reading — Verb Be Questions, Where/From & Can/Will Requests (Lapland)",
        "pages": "pp. 28–29, 31–33",
        "lesson_idea": "Ask and answer negative statements and Yes/No questions with 'be', use 'Where...from?' and prepositions (from, in, on), make polite requests/offers with Can/Will, and read about Lapland.",
        "vocabulary": ["aren't / isn't / I'm not", "Where are you from?", "from / in / on (streets)", "Can you...? / Will you...?", "I'll help you", "Lapland: The Land of the Midnight Sun"],
        "objectives": [
            "Form negative sentences and short answers with verb 'be' (I'm not, he isn't, they aren't; Yes, I am — NOT Yes, I'm).",
            "Use 'from' for origin, 'in' for cities/countries, and 'on' for streets/avenues (e.g., on Main Street, in Riyadh).",
            "Make polite requests with 'Can you / Will you...?' and polite offers with 'Can I / I'll...'.",
            "Read 'Lapland: The Land of the Midnight Sun' (p. 31) for specific geographical and cultural facts."
        ],
        "plan_5es": {
            "engage": "Ask: 'Are you from Brazil?' Elicit 'No, I'm not. I'm from Saudi Arabia.' Ask: 'Where is Abha?' Elicit 'It's in Saudi Arabia.'",
            "explore": "Examine the Grammar tables on p. 28: negative 'be', Yes/No short answers, prepositions (from, in, on), and Can/Will for requests and offers.",
            "explain": "Clarify key rules: 1) Do NOT contract affirmative short answers ('Yes, he is' — never 'Yes, he's'); 2) Prepositions: 'from' = origin (He's from Oman), 'in' = city/country (Rome is in Italy), 'on' = street name without house number (I live on Park Avenue); 3) Requests: 'Can/Will you open the window?' -> 'Sure.' Offers: 'I'll help you.'",
            "elaborate": "Read 'Lapland: The Land of the Midnight Sun' (northern Europe: Finland, Sweden, Norway, Russia) and complete a class contact card.",
            "evaluate": "Grammar & reading check on short answers, from/in/on, Can/Will requests, and Lapland comprehension."
        },
        "summary": {
            "concept": "Unit 4B consolidates negative and interrogative forms of 'be', contrasts location prepositions (from, in, on), introduces modal requests/offers (can, will), and explores Lapland in northern Europe.",
            "methods": [
                "Verb 'be' Negatives & Short Answers: I'm not | He/She/It isn't | You/We/They aren't. Affirmative short answers are NEVER contracted: 'Are you Saudi?' -> 'Yes, I am.' (NOT Yes, I'm).",
                "Prepositions (from / in / on): FROM = origin ('I'm from Jeddah') | IN = city or country ('Jeddah is in Saudi Arabia') | ON = street or avenue ('My house is on King Fahd Street').",
                "Requests & Offers: Request = 'Can you spell your name, please?' / 'Will you repeat that?' | Offer = 'Can I help you?' / 'I'll carry your bag.'"
            ],
            "golden_rule": "Use IN for cities and countries (in Riyadh, in Spain), ON for streets and avenues (on Oak Street), and NEVER use contractions in 'Yes' short answers ('Yes, she is' — NOT 'Yes, she's')!",
            "solved_example": "Complete with from, in, or on:\n• Mr. Rossi is [from] Milan. Milan is [in] Italy. His hotel is [on] Green Avenue."
        },
        "worksheet": [
            ("1) Fill in 'from', 'in', or 'on':\na) Where are they ___?\nb) Damascus is ___ Syria.\nc) The museum is ___ Main Street.", "a) from\nb) in\nc) on"),
            ("2) Answer with short answers:\na) Are Tim and Bob American? (No) -> _____________\nb) Is Nadia from Riyadh? (Yes) -> _____________", "a) No, they aren't.\nb) Yes, she is. (Do not contract 'she is' in affirmative short answers)."),
            ("3) Write a polite request asking someone to repeat their telephone number using 'Can' or 'Will'.", "Can you repeat your telephone number, please? (or: Will you repeat your telephone number, please?)")
        ],
        "mcq": [
            ("My school is _______ King Abdulaziz Street _______ Riyadh.", ["in / on", "on / in", "from / on", "at / from"], 1, "متوسط", "We use 'on' with streets/avenues and 'in' with cities/countries."),
            ("A: Are you a tourist here?  B: Yes, _______.", ["I'm", "I am", "you are", "I aren't"], 1, "متوسط", "Affirmative short answers never use contractions: 'Yes, I am' (not 'Yes, I'm')."),
            ("A: _______ is your friend from?  B: He's from Muscat, Oman.", ["When", "What", "Where", "How"], 2, "سهل", "'Where...from?' asks about a person's place of origin."),
            ("_______ you repeat your email address, please?", ["Are", "Can", "Am", "Do"], 1, "سهل", "'Can you...?' (or 'Will you...?') is used to make polite requests."),
            ("Why is Lapland called 'The Land of the Midnight Sun' in summer?", ["Because it rains every night", "Because the sun shines even at midnight in summer", "Because there are no cities", "Because it is in South America"], 1, "متوسط", "In northern Lapland during summer months, the sun does not set completely even at midnight."),
            ("A: Are Maria and Elena Mexican?  B: No, they _______. They're Spanish.", ["isn't", "aren't", "am not", "don't"], 1, "سهل", "With plural 'they', the negative short answer is 'No, they aren't.'")
        ],
        "tf": [
            ("We use the preposition 'on' before the name of a street or avenue, e.g., 'on First Avenue'.", True, "سهل", "In SuperGoal grammar, street and avenue names take 'on'."),
            ("It is correct to answer 'Is he Saudi?' with 'Yes, he's.'", False, "متوسط", "Never contract affirmative short answers; say 'Yes, he is.'")
        ],
        "essay": [
            ("Write 3 sentences giving a student's name, where he is from, and what street his house is on.", "His name is Tariq. He is from Dammam, in Saudi Arabia. His house is on Corniche Street.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-exp1",
        "chapter_id": "eng-g1m-t1-c1",
        "number": "EXP 1–4",
        "title": "Expansion Units 1–4: Language Review & Assessment",
        "pages": "pp. 34–39",
        "isAssessment": True,
        "lessonType": "chapter-test",
        "lesson_idea": "Comprehensive review and formative assessment of Units 1–4 covering verb 'be', possessive adjectives, dates/prepositions, demonstratives, imperatives, articles, and countries/nationalities.",
        "vocabulary": ["Language Review", "Caribbean trip", "Orders Everywhere", "school rules", "personal profile"],
        "objectives": [
            "Integrate and apply all grammar structures from Units 1–4 accurately in context.",
            "Read 'Win a Free Trip to the Caribbean!' and extract specific registration and travel details.",
            "Write a short informative paragraph about one's own country and prepare a set of school rules."
        ],
        "plan_5es": {
            "engage": "Quick team challenge reviewing Units 1–4: Greetings, Dates, Museum demonstratives, and Countries/Nationalities.",
            "explore": "Students complete the Language Review exercises on pp. 34–35 individually, then compare answers in pairs.",
            "explain": "Review common pitfalls across Units 1–4: in vs. on with dates/places, my/his/her/our/their, this/that/these/those, a/an/the, and affirmative short answers.",
            "elaborate": "Read 'Win a Free Trip to the Caribbean!' (p. 36) and the chant 'Orders, Orders, Everywhere' (p. 38) to reinforce imperatives.",
            "evaluate": "Administer the Unit 1–4 cumulative checkpoint quiz and provide immediate feedback."
        },
        "summary": {
            "concept": "Expansion Units 1–4 consolidates all communicative functions, vocabulary, and grammar from the first half of Term 1.",
            "methods": [
                "Verb 'be' & Possessives: I am (my), you are (your), he is (his), she is (her), we are (our), they are (their).",
                "Prepositions Summary: Time -> IN + month (in May), ON + day/date (on Sunday, on May 3rd). Place -> FROM + origin, IN + city/country, ON + street.",
                "Nouns & Pointers: a + consonant sound, an + vowel sound (singular only), the (specific); this/these (near), that/those (far); Imperatives: Verb / Don't + Verb."
            ],
            "golden_rule": "Check subject number (singular vs. plural) before choosing is/are, this/these, that/those, or a/an!",
            "solved_example": "Review Item:\n• '___ are ___ keys over there?' -> 'Are those your keys over there?' (plural + far = those; possession = your)."
        },
        "worksheet": [
            ("1) Complete with the correct word: 'Hello! ___ name is Majed. I ___ from Riyadh, ___ Saudi Arabia.'", "My / am / in."),
            ("2) Choose the right option: 'Please (don't / aren't) touch (those / that) fossils over there!'", "don't / those."),
            ("3) Write the date and preposition: 'The final exam is ___ Tuesday, December ___ (12).'", "on / twelfth (12th).")
        ],
        "mcq": [
            ("We are brothers, and _______ school is on King Salman Road.", ["their", "our", "his", "your"], 1, "سهل", "'We' takes the plural possessive adjective 'our'."),
            ("A: What are _______ things over there?  B: They're ancient fossils.", ["this", "that", "these", "those"], 3, "سهل", "Plural ('are / things') + far ('over there') = 'those'."),
            ("My birthday is _______ July, and my brother's birthday is _______ October 5th.", ["on / in", "in / on", "in / in", "on / on"], 1, "متوسط", "Month alone takes 'in' (in July); month + day takes 'on' (on October 5th)."),
            ("Look! That is _______ enormous meteor in _______ museum.", ["a / a", "an / the", "an / an", "the / an"], 1, "متوسط", "'enormous' begins with a vowel sound -> 'an'; specific museum -> 'the'."),
            ("A: Is Mr. Hariri from Jordan?  B: Yes, _______. He's Jordanian.", ["he's", "he is", "his", "he isn't"], 1, "متوسط", "Affirmative short answers with 'be' are never contracted: 'Yes, he is.'"),
            ("Please _______ late for your English class.", ["not be", "don't be", "aren't", "no be"], 1, "متوسط", "Negative imperatives with 'be' use 'Don't be...'"),
            ("_______ you spell your last name for the form, please?", ["Are", "Can", "Do", "Have"], 1, "سهل", "'Can you...?' is used for polite requests.")
        ],
        "tf": [
            ("In English, ordinal numbers like 'first, second, third' are used to say dates.", True, "سهل", "Dates in English use ordinal numbers, e.g., May third (May 3rd)."),
            ("We say 'I live in Main Street, on Jeddah.'", False, "سهل", "It is the opposite: 'I live ON Main Street, IN Jeddah.'")
        ],
        "essay": [
            ("Write a 4-sentence paragraph about your country (name, capital, nationality, and one famous place).", "My country is Saudi Arabia. Its capital city is Riyadh. People in my country are Saudi. Makkah and Al-Ula are famous places in Saudi Arabia.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u5-l1",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U5-A",
        "title": "Unit 5: Families, Families — Family Members & Relationships",
        "pages": "pp. 40–41, 44",
        "lesson_idea": "Identify nuclear and extended family members (grandparents, parents, uncle, aunt, cousin, nephew, niece, only child) and talk about family size.",
        "vocabulary": ["grandfather / grandmother / grandparents", "father / mother / parents", "son / daughter / children", "uncle / aunt / cousin", "brother / sister / only child", "husband / wife / married"],
        "objectives": [
            "Identify and name immediate and extended family members accurately from a family tree.",
            "Explain family relationships (e.g., My father's brother is my uncle; my aunt's child is my cousin).",
            "Understand 'only child', 'twins', 'big family', and 'small family' in conversation.",
            "Practice natural pronunciation of 'Do you...?' (/dʒu/) in family questions."
        ],
        "plan_5es": {
            "engage": "Draw a simple 3-generation family tree on the board and ask: 'Who is your father's father? Who is your mother's brother?'",
            "explore": "Examine the family portraits and trees on pp. 40–41, answering Quick Check comprehension questions about relationships.",
            "explain": "Clarify key family pairs: grandfather/grandmother (grandparents), father/mother (parents), husband/wife, son/daughter (children), brother/sister (siblings), uncle/aunt, cousin (used for both male and female!), and 'an only child' (no brothers or sisters).",
            "elaborate": "Role-play the conversation on p. 44 asking a classmate about brothers, sisters, uncles, aunts, and cousins.",
            "evaluate": "Vocabulary riddle check ('Your mother's sister is your ____')."
        },
        "summary": {
            "concept": "Unit 5A introduces complete vocabulary for immediate and extended family trees and expressions for describing family structure.",
            "methods": [
                "Immediate Family: parents (father/dad + mother/mom), husband & wife, children (son + daughter), brother & sister. 'An only child' = someone with no brothers or sisters.",
                "Extended Family: grandparents (grandfather + grandmother), grandchildren (grandson + granddaughter), uncle (father's or mother's brother), aunt (father's or mother's sister), cousin (uncle's or aunt's son or daughter)."
            ],
            "golden_rule": "The word 'cousin' is used for BOTH boys and girls (uncle's or aunt's son or daughter), and 'an only child' means a person who doesn't have any brothers or sisters.",
            "solved_example": "Solve the family riddles:\n1) My mother's brother is my [uncle].\n2) My uncle's daughter is my [cousin].\n3) Sarah has no brothers and no sisters. She is [an only child]."
        },
        "worksheet": [
            ("1) Complete the family relationships:\na) Your father's mother is your _________.\nb) Your mother's sister is your _________.\nc) Your uncle's son is your _________.", "a) grandmother\nb) aunt\nc) cousin"),
            ("2) What do we call a person who has NO brothers and NO sisters?", "An only child."),
            ("3) Write the male or female pair word for: (a) husband -> _____, (b) son -> _____, (c) uncle -> _____.", "(a) wife | (b) daughter | (c) aunt.")
        ],
        "mcq": [
            ("Your father's or mother's brother is your _______.", ["cousin", "uncle", "grandfather", "nephew"], 1, "سهل", "An uncle is the brother of your father or mother."),
            ("Your aunt and uncle's children are your _______.", ["parents", "cousins", "sisters", "grandchildren"], 1, "سهل", "The sons and daughters of your aunts and uncles are your cousins."),
            ("Majed doesn't have any brothers or sisters. He is _______.", ["a twin", "an only child", "a grandfather", "an uncle"], 1, "سهل", "Someone with no siblings is called 'an only child'."),
            ("My father and mother are my _______.", ["grandparents", "parents", "cousins", "uncles"], 1, "سهل", "Father + mother = parents; grandfather + grandmother = grandparents."),
            ("Mr. Ali and Mrs. Sara are husband and _______. They have two sons and one _______.", ["sister / aunt", "wife / daughter", "aunt / wife", "mother / brother"], 1, "سهل", "The pair of 'husband' is 'wife', and the pair of 'son' is 'daughter'.")
        ],
        "tf": [
            ("Your grandmother and grandfather are your grandparents.", True, "سهل", "Grandfather + grandmother = grandparents."),
            ("In English, 'cousin' is used only for boys, not for girls.", False, "متوسط", "'Cousin' refers to both male and female children of your aunt or uncle.")
        ],
        "essay": [
            ("Describe your family in 3 sentences (mention your parents and how many brothers, sisters, or cousins you have).", "I come from a big, happy family. I live with my parents, three brothers, and two sisters. I also have a lot of cousins.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u5-l2",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U5-B",
        "title": "Unit 5: Grammar & Reading — Verb Have, Possessive 's, How many/Who & Irregular Plurals",
        "pages": "pp. 42–43, 45–47",
        "lesson_idea": "Use the verb 'have/has' (affirmative, negative, questions), quantity expressions (any, a lot of/lots of), possessive 's/s', 'How many/Who', and regular/irregular plural nouns.",
        "vocabulary": ["have / has", "don't have / doesn't have", "Do you have...? / Does he have...?", "any / a lot of / lots of", "possessive 's and s'", "children / men / women / people / teeth / feet", "Family Values and Society"],
        "objectives": [
            "Conjugate 'have' (I/you/we/they have; he/she/it has) and form negatives and questions with do/does + have.",
            "Use 'any' in negative sentences and questions, and 'a lot of / lots of' for large quantities.",
            "Apply possessive 's for singular nouns (Fahad's brother) and s' for regular plural nouns (my parents' house).",
            "Form regular (-s, -es, -ies, -ves) and irregular plurals (child -> children, man -> men, woman -> women, person -> people) and read 'Family Values and Society'."
        ],
        "plan_5es": {
            "engage": "Contrast on the board: 'He HAS two brothers.' vs. 'Does he HAVE any sisters? No, he DOESN'T HAVE any sisters.' Ask students what happens to 'has' after 'does/doesn't'.",
            "explore": "Analyze the Grammar charts on pp. 42–43 covering verb 'have', any vs. a lot of, possessive 's / s', How many / Who, and regular/irregular plural nouns.",
            "explain": "Teach the rules: 1) After do/does/don't/doesn't, ALWAYS use base 'have' (never 'has'); 2) Use 'any' with plural nouns in questions & negatives ('Do you have any cousins?'); 3) Singular possessive = noun + 's (Mona's cat), regular plural possessive = noun + s' (the boys' school); 4) Memorize irregular plurals (man->men, woman->women, child->children, person->people, foot->feet, tooth->teeth).",
            "elaborate": "Read 'Family Values and Society' (p. 45) about strong family ties and respect for elders, then write a short text about a family.",
            "evaluate": "Grammar & reading test on have/has, doesn't have any, 's vs. s', and irregular plurals."
        },
        "summary": {
            "concept": "Unit 5B focuses on expressing possession and family relationships using 'have/has', possessive apostrophes ('s and s'), quantity words (any, a lot of), and plural noun spelling rules.",
            "methods": [
                "Verb 'have': Affirmative: I/You/We/They have | He/She/It has. Negative: don't have | doesn't have (NOT doesn't has!). Questions: Do I/you/we/they have...? | Does he/she/it have...?",
                "Quantifiers & Questions: 'How many brothers do you have?' | 'Do you have ANY sisters?' | 'I don't have ANY sisters, but I have A LOT OF (LOTS OF) cousins.' | 'Who' asks about people.",
                "Possessive 's & Plurals: Singular: Omar's uncle. Plural ending in -s: my grandparents' house. Irregular plurals: child -> children, man -> men, woman -> women, person -> people (take 's: children's toys), shelf/wife -> shelves/wives, baby -> babies."
            ],
            "golden_rule": "After 'does' or 'doesn't', ALWAYS return to base form 'have' ('Does she have...?' / 'He doesn't have any...'); and remember 'child -> children' (never 'childs')!",
            "solved_example": "Correct the errors:\n1) 'She doesn't has any brothers.' -> 'She doesn't HAVE any brothers.'\n2) 'How many childs do they have?' -> 'How many CHILDREN do they have?'"
        },
        "worksheet": [
            ("1) Complete with have, has, don't have, or doesn't have:\na) Maha _______ one sister, but she _______ any brothers.\nb) Does Ali _______ a big family?", "a) has / doesn't have\nb) have"),
            ("2) Write the plural form of: (child, woman, man, person, baby, wife).", "child -> children | woman -> women | man -> men | person -> people | baby -> babies | wife -> wives."),
            ("3) Choose the correct possessive form:\na) This is (Taher's / Tahers') father.\nb) That is my (parent's / parents') car (both mom and dad).", "a) Taher's (singular owner)\nb) parents' (plural noun ending in -s)")
        ],
        "mcq": [
            ("Mona _______ two sisters, but she doesn't _______ any brothers.", ["have / has", "has / have", "has / has", "have / have"], 1, "متوسط", "Affirmative with 'Mona' (she) uses 'has'; after 'doesn't' we must use base 'have'."),
            ("Do you have _______ uncles and aunts?", ["any", "a", "an", "lot"], 0, "سهل", "'Any' is used before plural nouns in questions and negative sentences."),
            ("_______ cousins does Saeed have?", ["Who", "When", "How many", "Where"], 2, "سهل", "'How many + plural noun' asks about quantity/number."),
            ("What is the correct plural of 'child' and 'woman'?", ["childs / womans", "children / women", "childrens / womens", "childes / woman"], 1, "سهل", "'child -> children' and 'woman -> women' are irregular plural nouns."),
            ("Adel and Sami share one room. That is _______ room.", ["Adel and Sami's", "Adels and Samis", "Adel's and Sami", "Adel"], 0, "تحدٍّ", "When two people share one thing, add 's to the second name: Adel and Sami's room."),
            ("That big house belongs to my two uncles. It is my _______ house.", ["uncle's", "uncles'", "uncles", "uncles's"], 1, "متوسط", "For a regular plural noun ending in -s (two uncles), put the apostrophe after the -s: uncles'.")
        ],
        "tf": [
            ("In questions with 'Does', we say 'Does he have a brother?' (not 'Does he has').", True, "سهل", "Auxiliary 'does' takes the third-person -s, so the main verb stays in base form 'have'."),
            ("The plural of 'person' in everyday English is 'peoples' with an -s.", False, "متوسط", "The irregular plural of 'person' is 'people'.")
        ],
        "essay": [
            ("Write 3 sentences about a friend's family using 'has', 'doesn't have any', and 'a lot of'.", "My friend Tariq has two brothers. He doesn't have any sisters. He has a lot of cousins in Riyadh.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u6-l1",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U6-A",
        "title": "Unit 6: Is There a View? — Rooms, Furniture & House Features",
        "pages": "pp. 48–49, 52",
        "lesson_idea": "Name rooms in a house/apartment, identify furniture and appliances in each room, and talk about outdoor features like a yard, balcony, garage, and view.",
        "vocabulary": ["bedroom / bathroom / living room / dining room / kitchen", "garage / yard / garden / balcony / laundry room", "sofa / armchair / rug / curtains / closet", "stove / refrigerator / microwave / dishwasher", "shower / sink / mirror / bed", "view / upstairs / downstairs"],
        "objectives": [
            "Name all major rooms and areas of a house or apartment accurately.",
            "Classify furniture and household appliances according to the room where they belong.",
            "Ask and answer questions about home features ('Does the apartment have a balcony? Is there a view?').",
            "Practice rising intonation in Yes/No questions about houses."
        ],
        "plan_5es": {
            "engage": "Display a cross-section diagram of a two-story house and ask: 'Where do we cook? Where do we sleep? Where do we park the car?'",
            "explore": "Explore the illustrated house on pp. 48–49, listing at least three items found in each room (living room, kitchen, dining room, bedroom, bathroom, yard).",
            "explain": "Organize vocabulary by room: Living room (sofa, armchair, coffee table, curtains, television, rug); Kitchen (stove, refrigerator/fridge, cabinets, sink, microwave); Bedroom (bed, closet, desk, lamp); Bathroom (shower, bathtub, mirror, washbasin); Exterior (garage, balcony, garden/yard).",
            "elaborate": "Role-play the conversation on p. 52 describing a new apartment/house to a friend.",
            "evaluate": "Quick classification and odd-one-out vocabulary check on rooms and furniture."
        },
        "summary": {
            "concept": "Unit 6A provides essential vocabulary for describing homes, rooms, furniture, and appliances inside and outside a house or apartment.",
            "methods": [
                "Rooms & Areas: living room (غرفة المعيشة), dining room (غرفة الطعام), kitchen (المطبخ), bedroom (غرفة النوم), bathroom (دورة المياه), laundry room (غرفة الغسيل), garage (مرآب السيارة), balcony (شرفة), yard / garden (فناء / حديقة).",
                "Key Furniture & Appliances: sofa & armchair (living room), stove & refrigerator (kitchen), table & chairs (dining room), bed & closet (bedroom), shower & mirror (bathroom)."
            ],
            "golden_rule": "Group furniture by room function: cook/keep food cold = stove & refrigerator (kitchen); relax/watch TV = sofa & armchair (living room); sleep/keep clothes = bed & closet (bedroom).",
            "solved_example": "Odd one out:\n• [stove — refrigerator — bed — microwave] -> 'bed' is the odd one out because it belongs in the bedroom, while the others are in the kitchen."
        },
        "worksheet": [
            ("1) Name two pieces of furniture or appliances you find in: (a) the kitchen, (b) the living room, (c) the bedroom.", "(a) Kitchen: stove, refrigerator.\n(b) Living room: sofa, armchair (or TV, rug).\n(c) Bedroom: bed, closet (or lamp, desk)."),
            ("2) Where do people usually park their car at home, and where do they plant flowers and trees?", "• They park their car in the garage.\n• They plant flowers and trees in the garden / yard."),
            ("3) What does 'Is there a view?' mean when talking about an apartment?", "It asks if you can see something beautiful or interesting (like the sea, a park, or the city skyline) from the windows or balcony.")
        ],
        "mcq": [
            ("You keep milk, fruit, and cold food in the _______ in the kitchen.", ["closet", "refrigerator", "shower", "bookcase"], 1, "سهل", "A refrigerator (fridge) keeps food cold in the kitchen."),
            ("In the living room, there is a comfortable _______ and two armchairs.", ["stove", "sofa", "bathtub", "garage"], 1, "سهل", "Sofas and armchairs are seating furniture in the living room."),
            ("Where do you hang your clothes inside the bedroom?", ["In the sink", "In the closet", "In the stove", "On the stove"], 1, "سهل", "Clothes are kept in a closet (wardrobe) in the bedroom."),
            ("My father parks his car in the _______ next to the house.", ["balcony", "kitchen", "garage", "bathroom"], 2, "سهل", "Cars are parked inside a garage."),
            ("We eat dinner together around a big table in the _______.", ["laundry room", "dining room", "bathroom", "closet"], 1, "سهل", "Meals are eaten at the table in the dining room.")
        ],
        "tf": [
            ("A stove and a microwave are kitchen appliances used for cooking and heating food.", True, "سهل", "Both belong in the kitchen."),
            ("A washing machine is usually placed on the dining room table.", False, "سهل", "A washing machine belongs in the laundry room (or kitchen/utility area), never on a dining table.")
        ],
        "essay": [
            ("Describe your bedroom in 3 simple sentences naming at least three objects in it.", "My bedroom is comfortable and clean. There is a bed, a big closet, and a desk in my room. There is also a lamp on my desk.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u6-l2",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U6-B",
        "title": "Unit 6: Grammar & Reading — There is/There are, Prepositions of Place & Conjunctions (and/but/or)",
        "pages": "pp. 50–51, 53–55",
        "lesson_idea": "Describe existence and location of objects using There is/There are (affirmative, negative, questions), prepositions (in, on, under, in front of, behind), and conjunctions (and, but, or), and read 'Unusual Houses'.",
        "vocabulary": ["There is (There's) / There are", "Is there...? / Are there...?", "in / on / under / in front of / behind", "and / but / or", "Unusual Houses", "cave house / houseboat"],
        "objectives": [
            "Use 'There is / There isn't / Is there...?' with singular nouns and 'There are / There aren't / Are there...?' with plural nouns.",
            "Describe the exact location of objects using in, on, under, in front of, and behind.",
            "Connect ideas smoothly using coordinating conjunctions: 'and' (addition), 'but' (contrast), and 'or' (choice/negatives).",
            "Read 'Unusual Houses' (p. 53) and write a descriptive paragraph about one's home."
        ],
        "plan_5es": {
            "engage": "Place a book ON a desk, a bag UNDER the desk, and stand IN FRONT OF the desk. Ask: 'Is there a book on the desk? Where is the bag?'",
            "explore": "Study the Grammar charts on p. 50 for 'There is / There are', prepositions of place, and conjunctions 'and, but, or' (p. 54 Writing Corner).",
            "explain": "Clarify: 1) 'There's' = There is (+ singular: There's a rug), 'There are' (+ plural: There are two windows; note: no contraction for There are); 2) Prepositions: in (داخل), on (على), under (تحت), in front of (أمام), behind (خلف); 3) Conjunctions: 'and' adds similar info, 'but' shows contrast (There's a stove, but there isn't a dishwasher), 'or' offers alternatives or joins items after a negative verb (There isn't a yard or a garage).",
            "elaborate": "Read 'Unusual Houses' (p. 53) about unique homes around the world and describe a dream house using There is/are, prepositions, and and/but/or.",
            "evaluate": "Quiz testing There is/are, prepositions of location, and choosing between and, but, and or."
        },
        "summary": {
            "concept": "Unit 6B teaches how to state what exists in a place (There is / There are), specify where objects are located (prepositions of place), and join ideas logically (and, but, or).",
            "methods": [
                "There is / There are: Singular -> There is (There's) a table. / There isn't a garage. / Is there a balcony? — Yes, there is. Plural -> There are three bedrooms. / There aren't any trees. / Are there curtains? — No, there aren't.",
                "Prepositions of Place: in (in the closet), on (on the table), under (under the bed), in front of (in front of the sofa), behind (behind the house).",
                "Conjunctions: AND = addition ('a sofa and an armchair'); BUT = contrast ('The room is small, but it's nice'); OR = choice in questions ('tea or coffee?') and joining nouns after negatives ('There isn't a yard or a balcony')."
            ],
            "golden_rule": "Match 'There IS' with a singular first noun and 'There ARE' with a plural noun; use 'AND' to add, 'BUT' to contrast, and 'OR' in choices and negative lists!",
            "solved_example": "Combine and complete:\n1) [There are] four chairs [in] the dining room, [but] [there isn't] a rug [under] the table.\n2) Does the house have a garden [or] a garage?"
        },
        "worksheet": [
            ("1) Complete with 'There is', 'There are', 'Is there', or 'Are there':\na) _______ three bedrooms upstairs.\nb) _______ a garden behind your house?\nc) _______ any flowers on the table?", "a) There are\nb) Is there\nc) Are there"),
            ("2) Fill in the correct conjunction (and, but, or):\na) There is a bed ___ a desk in my room.\nb) Our apartment is small, ___ it is very comfortable.\nc) There isn't a balcony ___ a yard.", "a) and\nb) but\nc) or"),
            ("3) Choose the logical preposition (on, under, behind, in):\n'The rug is _______ the floor, _______ the coffee table, and the clothes are _______ the closet.'", "on / under / in.")
        ],
        "mcq": [
            ("_______ a big mirror on the bathroom wall.", ["There are", "There is", "Are there", "There aren't"], 1, "سهل", "'a big mirror' is singular, so we use 'There is'."),
            ("_______ any trees in front of the building?", ["Is there", "There is", "Are there", "There's"], 2, "سهل", "'trees' is plural and the sentence is a question, so we use 'Are there'."),
            ("The cat is hiding _______ the bed, on the floor.", ["in", "under", "on", "or"], 1, "سهل", "Hiding on the floor beneath the bed = 'under the bed'."),
            ("The house has a nice living room, _______ it doesn't have a dining room.", ["and", "but", "or", "so"], 1, "متوسط", "The first clause is affirmative and the second is negative (contrast), so we use 'but'."),
            ("There isn't a garage _______ a swimming pool at our apartment.", ["and", "but", "or", "behind"], 2, "متوسط", "After a negative verb ('There isn't'), we use 'or' to connect two missing items."),
            ("A coffee table is usually _______ the sofa in the living room.", ["in front of", "in", "on", "under"], 0, "سهل", "A coffee table stands in front of the sofa.")
        ],
        "tf": [
            ("To answer 'Is there a view from the balcony?' affirmatively, we say 'Yes, there is.'", True, "سهل", "Short answer matches 'Is there...?' -> 'Yes, there is.' / 'No, there isn't.'"),
            ("We use 'but' to join two similar affirmative items like 'a bed but a lamp'.", False, "سهل", "We use 'and' to add similar items ('a bed and a lamp'); 'but' shows contrast.")
        ],
        "essay": [
            ("Write 3 sentences describing your living room using 'There is', 'There are', a preposition of place, and 'and' or 'but'.", "There is a big sofa and a television in our living room. There are two armchairs in front of the window. The room is not huge, but it is very bright and comfortable.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u7-l1",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U7-A",
        "title": "Unit 7: Where Do You Live? — City Places & Giving Directions",
        "pages": "pp. 56–57, 60",
        "lesson_idea": "Name neighborhood facilities and city landmarks, ask for locations, and give clear street directions using imperatives.",
        "vocabulary": ["neighborhood / post office / bank / pharmacy", "bookstore / supermarket / mall / restaurant", "park / gym / subway station / bus stop", "turn left / turn right / go straight", "on the corner / take the bus"],
        "objectives": [
            "Identify common neighborhood places and services (bank, pharmacy, post office, supermarket, bookstore, park, gym).",
            "Connect daily needs with neighborhood places (e.g., buy medicine at a pharmacy, mail a letter at a post office).",
            "Ask for and give street directions clearly ('Excuse me, where is the bank? Go straight and turn right on Second Avenue').",
            "Follow spoken directions on a neighborhood street map."
        ],
        "plan_5es": {
            "engage": "Ask students: 'Where do you go in your neighborhood to buy books? To get medicine? To exercise? To pray or relax?'",
            "explore": "Examine the neighborhood map on pp. 56–57, locating every store/service and checking comprehension statements.",
            "explain": "Teach city places vocabulary and direction phrases: 'Go straight (ahead)', 'Go up/down the street', 'Turn left', 'Turn right', 'It's on the corner of First Street and Main Avenue'.",
            "elaborate": "Practice the directions conversation (p. 60) in pairs using the neighborhood map to guide a visitor from the subway/bus stop to different destinations.",
            "evaluate": "Map-reading and vocabulary quiz matching places and direction commands."
        },
        "summary": {
            "concept": "Unit 7A focuses on neighborhood places, community services, and practical expressions for asking for and giving directions in a city.",
            "methods": [
                "Neighborhood Places: pharmacy (صيدلية - medicine), bookstore (مكتبة بيع كتب - books), library (مكتبة قراءة واستعارة), bank (بنك), post office (مكتب بريد), supermarket / grocery store (متجر تموينات), health club / gym (نادٍ رياضي), park (حديقة عامة), mall (مركز تجاري).",
                "Giving Directions (Imperatives): 'Go straight.' (اتجه للأمام مباشرة) | 'Turn right.' (انعطف يميناً) | 'Turn left.' (انعطف يساراً) | 'Go to the corner.' (اذهب إلى الزاوية)."
            ],
            "golden_rule": "Don't confuse 'bookstore' (where you BUY books) with 'library' (where you BORROW/READ books); and use base imperatives (Go straight, Turn left) to give clear directions.",
            "solved_example": "Give directions:\nA: Excuse me. How do I get to the pharmacy?\nB: Go straight on Main Street and turn left at the corner. It's next to the bank."
        },
        "worksheet": [
            ("1) Where in the neighborhood do you go to:\na) buy medicine? -> _______\nb) buy groceries and food? -> _______\nc) work out and exercise? -> _______", "a) pharmacy\nb) supermarket (or convenience/grocery store)\nc) gym (health club)"),
            ("2) Translate/explain these three direction commands: (Go straight — Turn right — Turn left).", "• Go straight: walk/drive forward without turning.\n• Turn right: change direction to the right side.\n• Turn left: change direction to the left side."),
            ("3) Write a polite question to ask a stranger for the location of the nearest post office.", "Excuse me, where is the nearest post office?")
        ],
        "mcq": [
            ("I need to buy some medicine. Is there a _______ near here?", ["bookstore", "pharmacy", "post office", "gym"], 1, "سهل", "Medicine is bought at a pharmacy."),
            ("Adel likes reading. He often buys new books at the _______.", ["bank", "restaurant", "bookstore", "park"], 2, "سهل", "You buy books at a bookstore."),
            ("A: Excuse me, how do I get to the museum?  B: _______ straight ahead, and turn right at the bank.", ["Going", "Go", "Goes", "To go"], 1, "سهل", "Directions use imperative verbs in the base form: 'Go straight ahead...'"),
            ("People go to the _______ to send letters and packages.", ["post office", "health club", "supermarket", "restaurant"], 0, "سهل", "Letters and parcels are mailed at the post office."),
            ("Faisal works out and exercises three times a week at the _______.", ["pharmacy", "bank", "gym", "bookstore"], 2, "سهل", "A gym (health club) is a place for exercise and fitness.")
        ],
        "tf": [
            ("'Turn left' is the opposite direction of 'Turn right'.", True, "سهل", "Left and right are opposite directions."),
            ("You go to a bank to buy fruits and vegetables.", False, "سهل", "You buy fruits and vegetables at a supermarket or grocery store, not a bank.")
        ],
        "essay": [
            ("Name three places in your neighborhood and write what people do there.", "In my neighborhood, there is a mosque, a supermarket, and a park. People buy food at the supermarket, and families walk and relax in the park.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u7-l2",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U7-B",
        "title": "Unit 7: Grammar & Reading — Live + Prepositions, Place Prepositions & Comparatives/Superlatives",
        "pages": "pp. 58–59, 61–63",
        "lesson_idea": "Use 'live + in/on', prepositions of place (across from, between, next to, near, far from, on the corner of), comparative and superlative adjectives, and read 'Famous Neighborhoods'.",
        "vocabulary": ["live in (city/floor) / live on (street/floor!)", "across from / between / next to / near / far from", "comparative (-er than / more ... than)", "superlative (the -est / the most ...)", "good -> better -> the best", "bad -> worse -> the worst", "Famous Neighborhoods"],
        "objectives": [
            "Use 'live in' (city, country, apartment) and 'live on' (street name, floor: on the third floor) accurately.",
            "Describe relative positions of buildings using across from, between...and..., next to, on, near, and far from.",
            "Form comparative adjectives (-er than / more...than) and superlative adjectives (the -est / the most...) including irregulars (good/better/best, bad/worse/worst).",
            "Read 'Famous Neighborhoods' (p. 61) and write a postcard/description of one's neighborhood."
        ],
        "plan_5es": {
            "engage": "Draw three buildings in a row [Bank] [Pharmacy] [Park], with [Mall] across the street. Ask: 'Where is the pharmacy? Where is the mall?'",
            "explore": "Study the Grammar charts on p. 58: live + preposition, place prepositions, and comparative/superlative adjectives.",
            "explain": "Detail the rules: 1) Live IN a city/country/building, Live ON a street AND ON a floor ('on the second floor'); 2) Place prepositions: 'between A and B', 'next to', 'across from' (opposite side of the street), 'near' vs. 'far from'; 3) Comparatives compare 2 things: short adj + -er + than (bigger than, nicer than, busier than), long adj -> more + adj + than (more expensive than); Superlatives compare 3+: the + short adj + -est (the tallest), the most + long adj (the most famous); Irregulars: good -> better -> the best; bad -> worse -> the worst.",
            "elaborate": "Read 'Famous Neighborhoods' (p. 61) and compare neighborhoods/restaurants in the student's city using comparatives and superlatives.",
            "evaluate": "Grammar & reading quiz on prepositions of place, live in/on, and comparative/superlative forms."
        },
        "summary": {
            "concept": "Unit 7B combines spatial prepositions for describing building locations with comparative and superlative adjectives for comparing places in a city.",
            "methods": [
                "Live + Preposition: I live IN Jeddah (city/country). I live ON Olaya Street (street). I live ON the third floor (floor of a building).",
                "Prepositions of Place: next to (بجانب), between X and Y (بين شيئين), across from (مقابل في الجهة الأخرى من الشارع), on the corner of (على زاوية), near (قريب من) ≠ far from (بعيد عن).",
                "Comparatives & Superlatives: Short adjectives -> tall / taller than / the tallest; big / bigger than / the biggest; busy / busier than / the busiest. Long adjectives -> popular / more popular than / the most popular. Irregular -> good / better than / the best; bad / worse than / the worst; far / farther than / the farthest."
            ],
            "golden_rule": "Look for 'than' -> use Comparative (-er / more...); look for 'the' (comparing 3 or more) -> use Superlative (the -est / the most...). And remember: live ON the first/second/third floor!",
            "solved_example": "Fill in the blanks:\n1) The pharmacy is [between] the bank [and] the bookstore.\n2) Our apartment is [on] the fourth floor.\n3) Pizza House is [better] than Burger Corner, but Al-Nakheel is [the best] restaurant in town!"
        },
        "worksheet": [
            ("1) Fill in 'in' or 'on':\na) Adel lives ___ Riyadh.\nb) He lives ___ Airport Road.\nc) His apartment is ___ the fifth floor.", "a) in (city)\nb) on (street/road)\nc) on (floor)"),
            ("2) Choose the right preposition (between, across from, next to):\n'The post office is in the middle, _______ the bank and the café. The park is on the other side of the street, _______ the post office.'", "between / across from."),
            ("3) Write the comparative and superlative forms of: (tall, expensive, good, bad).", "• tall -> taller than -> the tallest\n• expensive -> more expensive than -> the most expensive\n• good -> better than -> the best\n• bad -> worse than -> the worst")
        ],
        "mcq": [
            ("Our family lives in an apartment _______ the third floor.", ["in", "on", "at", "between"], 1, "متوسط", "In English, we use 'on' with floors of a building: 'on the third floor'."),
            ("The bookstore is _______ the bank and the pharmacy.", ["across from", "next", "between", "far"], 2, "سهل", "'Between' is used when a place is in the middle of two things ('between X and Y')."),
            ("The new shopping mall is _______ than the old market.", ["big", "bigger", "biggest", "more big"], 1, "سهل", "With 'than', we use the comparative form of short adjective 'big' -> 'bigger' (double g)."),
            ("That is _______ restaurant in our neighborhood!", ["good", "better", "the best", "the goodest"], 2, "متوسط", "Comparing all restaurants in the neighborhood with 'the' requires the irregular superlative of good -> 'the best'."),
            ("Downtown traffic is _______ than traffic in a small village.", ["more busy", "busier", "the busiest", "busy"], 1, "متوسط", "Two-syllable adjectives ending in -y change -y to -ier before 'than': busier (or worse)."),
            ("This hotel is _______ than the hostel near the station.", ["expensiver", "more expensive", "most expensive", "expensive"], 1, "سهل", "'Expensive' is a long adjective (3 syllables), so its comparative is 'more expensive' (+ than).")
        ],
        "tf": [
            ("The comparative form of 'bad' is 'worse', and its superlative is 'the worst'.", True, "متوسط", "'bad -> worse -> the worst' is an irregular adjective pattern."),
            ("We use 'between' for only one neighbor, e.g., 'The bank is between the park.'", False, "سهل", "'Between' requires two reference points (between the park and the mall) or a plural noun; for one neighbor we use 'next to' or 'across from'.")
        ],
        "essay": [
            ("Write 3 sentences describing your neighborhood: state where you live, what is near/next to your home, and compare two places.", "I live in a quiet neighborhood in Riyadh on King Abdullah Road. There is a nice park next to our house and a supermarket across from the park. The supermarket is bigger and more popular than the small corner store.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u8-l1",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U8-A",
        "title": "Unit 8: What Are You Doing? — Everyday Activities & Hangouts",
        "pages": "pp. 64–65, 68",
        "lesson_idea": "Describe actions and leisure activities people are doing right now (surfing the Internet, chatting, eating snacks, shopping, studying) and practice the -ing pronunciation.",
        "vocabulary": ["eating / drinking / ordering food", "talking on the cell phone / texting / chatting online", "surfing the Internet / playing video games", "reading a magazine / waiting for a friend / shopping", "food court / mall / hangout", "What's up?"],
        "objectives": [
            "Name common ongoing leisure, phone, and mall/home activities using action verbs.",
            "Describe what different people in a scene are doing at the moment of speaking.",
            "Pronounce the '-ing' verb ending /ɪŋ/ clearly without dropping or hardening the final sound.",
            "Use natural phone and casual conversation expressions ('Hello? What are you doing? What's up?')."
        ],
        "plan_5es": {
            "engage": "Mime actions in front of the class (typing on a phone, reading a book, drinking water) and ask: 'What am I doing right now?'",
            "explore": "Examine the busy scene on pp. 64–65, matching characters with the actions they are doing right now.",
            "explain": "Present high-frequency action collocations: talk on the phone, surf the Internet, chat with friends, eat a sandwich/snack, drink juice, wait for the bus, read a magazine, do homework; model smooth /ɪŋ/ pronunciation.",
            "elaborate": "Role-play a phone call conversation (p. 68) between two friends talking about what they and their family members are doing right now.",
            "evaluate": "Vocabulary and listening-style check matching ongoing activities with contexts."
        },
        "summary": {
            "concept": "Unit 8A builds action-verb vocabulary and collocations for describing ongoing daily and leisure activities at home, on the phone, or at a favorite hangout.",
            "methods": [
                "Key Action Collocations: surf the Internet (يتصفح الإنترنت), chat online / talk on the cell phone (يتحدث بالهاتف), wait for a friend (ينتظر صديقاً), do homework (يؤدي الواجب), read a magazine/book (يقرأ مجلة/كتاباً), eat a snack / drink coffee (يتناول وجبة خفيفة).",
                "Spelling -ing forms: Most verbs + ing (eat -> eating, wait -> waiting); silent -e drops -e + ing (write -> writing, have -> having); CVC short vowel doubles final consonant (shop -> shopping, sit -> sitting, swim -> swimming)."
            ],
            "golden_rule": "When adding '-ing': drop silent 'e' (make -> making) and double the final consonant in short CVC verbs (sit -> sitting, shop -> shopping)!",
            "solved_example": "Spell the -ing form correctly:\n• read -> reading | write -> writing | run -> running | study -> studying (keep y!)."
        },
        "worksheet": [
            ("1) Write the correct '-ing' spelling for: (eat, write, shop, sit, study, have).", "• eat -> eating | write -> writing | shop -> shopping | sit -> sitting | study -> studying | have -> having."),
            ("2) Complete the collocations with a suitable verb: (a) _______ the Internet, (b) _______ homework, (c) _______ on the phone.", "(a) surf (surfing) | (b) do (doing) | (c) talk (talking)."),
            ("3) What does the informal greeting 'What's up?' mean among friends?", "It means 'What's happening?' or 'What are you doing?'")
        ],
        "mcq": [
            ("Faisal is _______ the Internet on his laptop right now.", ["eating", "surfing", "drinking", "wearing"], 1, "سهل", "The correct English collocation is 'surf / surfing the Internet'."),
            ("Which verb has the CORRECT '-ing' spelling?", ["writeing", "shoping", "sitting", "studing"], 2, "متوسط", "'sit' doubles the 't' -> sitting; write -> writing, shop -> shopping, study -> studying."),
            ("Mona is at the mall food court. She is _______ a sandwich and drinking juice.", ["reading", "eating", "surfing", "sleeping"], 1, "سهل", "You eat a sandwich at the food court."),
            ("Sami is standing at the bus stop. He is _______ for the school bus.", ["waiting", "cooking", "driving", "writing"], 0, "سهل", "'Waiting for the bus' matches standing at the bus stop."),
            ("Noura is in her room. She is _______ her English homework.", ["making", "doing", "playing", "going"], 1, "سهل", "We say 'do / doing homework' (not 'making homework').")
        ],
        "tf": [
            ("When adding '-ing' to 'study', we keep the 'y' and write 'studying'.", True, "متوسط", "Unlike -ed/-es, we never drop 'y' before '-ing' (study -> studying, play -> playing)."),
            ("The correct '-ing' spelling of 'have' is 'haveing'.", False, "سهل", "Drop the silent final '-e' before adding '-ing': having.")
        ],
        "essay": [
            ("Write 3 sentences describing three activities people often do at a shopping mall or park.", "At the mall, some people are shopping for clothes. Teenagers are eating snacks and chatting at the food court. Children are playing happily.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-u8-l2",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "U8-B",
        "title": "Unit 8: Grammar & Reading — Present Progressive Tense & Would like (to)",
        "pages": "pp. 66–67, 69–71",
        "lesson_idea": "Form affirmative, negative, Yes/No, and Wh- questions in the Present Progressive tense (be + verb-ing), express polite desires/orders with 'would like / would like to', and read 'Teenagers' Favorite Place'.",
        "vocabulary": ["am / is / are + verb-ing", "What are you doing?", "right now / now", "would like + noun (I'd like...)", "would like to + base verb", "Teenagers' Favorite Place"],
        "objectives": [
            "Form the Present Progressive tense (am/is/are + verb-ing) in affirmative, negative, and question sentences for actions happening right now.",
            "Ask and answer 'What + be + subject + doing?' accurately.",
            "Distinguish between 'would like + noun' (I'd like a sandwich) and 'would like to + base verb' (I'd like to order).",
            "Read 'Teenagers' Favorite Place' (p. 69) and write about ongoing activities of family and friends."
        ],
        "plan_5es": {
            "engage": "Write on the board: 'Ali is studying now.' vs. 'I'd like a cup of tea. / I'd like to go to the mall.' Ask students what formula follows 'is' and what follows 'would like'.",
            "explore": "Analyze the Grammar charts on p. 66 covering Present Progressive (statements, negatives, Yes/No questions, What questions) and 'Would like / Would like to'.",
            "explain": "Teach the two core structures: 1) Present Progressive = Subject + am/is/are (+ not) + Verb-ing (used for actions happening right now). Questions invert am/is/are with the subject ('Are they watching TV? What is he doing?'); 2) Polite wants: 'would like' (contracted 'd like) + NOUN ('I'd like a pizza, please'), and 'would like TO' + BASE VERB ('Would you like to hang out at the mall?').",
            "elaborate": "Read 'Teenagers' Favorite Place' (p. 69) about malls as safe social hangouts and write a paragraph describing what everyone at home is doing right now.",
            "evaluate": "Quiz testing Present Progressive forms and 'would like' vs. 'would like to'."
        },
        "summary": {
            "concept": "Unit 8B teaches the Present Progressive tense for actions in progress right now, alongside polite requests and invitations using 'would like' and 'would like to'.",
            "methods": [
                "Present Progressive Formula: I am (not) working | He/She/It is (isn't) working | You/We/They are (aren't) working.",
                "Questions in Present Progressive: Yes/No -> 'Is he studying?' — 'Yes, he is. / No, he isn't.' Wh- -> 'What are you doing?' — 'I'm reading a book.'",
                "Would like vs. Would like to: 'would like' ('d like) is a polite way to say 'want'. Use WOULD LIKE + NOUN ('I'd like some juice.') and WOULD LIKE TO + BASE VERB ('I'd like to watch the game. / Would you like to come?')."
            ],
            "golden_rule": "Never forget the verb 'be' (am/is/are) before Verb-ing in Present Progressive! And use 'would like + noun', but 'would like TO + verb'.",
            "solved_example": "Complete the sentences:\n1) Look! The boys [are playing] football in the yard right now.\n2) A: What [would] you [like] to drink?  B: [I'd like] an orange juice, please.\n3) He [would like to] buy a new laptop."
        },
        "worksheet": [
            ("1) Put the verbs in the Present Progressive:\na) Listen! My brother _______ (talk) on the phone.\nb) They _______ (not / watch) TV right now.\nc) What _______ you _______ (do)?", "a) is talking\nb) aren't watching (are not watching)\nc) are / doing"),
            ("2) Fill in 'would like' or 'would like to':\na) I ___________ a cheese sandwich, please.\nb) We ___________ visit the science museum today.", "a) would like (+ noun: a cheese sandwich)\nb) would like to (+ base verb: visit)"),
            ("3) Answer with a short answer: 'Are your friends studying at the library now?' (Yes).", "Yes, they are.")
        ],
        "mcq": [
            ("A: What _______ Ahmed doing right now?  B: He's surfing the Internet.", ["am", "is", "are", "does"], 1, "سهل", "Present progressive singular question: 'What + is + subject + doing?'"),
            ("Look! Hanan and Asma _______ for clothes at the mall.", ["shop", "is shopping", "are shopping", "shopping"], 2, "سهل", "'Hanan and Asma' is plural (they) + ongoing action ('Look!') -> 'are shopping'."),
            ("Waiter: Can I help you?  Customer: Yes, I'd _______ a chicken sandwich and a salad, please.", ["like", "like to", "likes", "liking"], 0, "متوسط", "Before a noun ('a chicken sandwich'), we use 'would like' ('I'd like') without 'to'."),
            ("Would you _______ go to the bookstore with me this afternoon?", ["like", "like to", "likes to", "liking"], 1, "متوسط", "Before a base verb ('go'), we must use 'would like to'."),
            ("A: Are the children sleeping?  B: No, they _______. They're playing.", ["isn't", "aren't", "don't", "not"], 1, "سهل", "Negative short answer for 'Are they...?' is 'No, they aren't.'"),
            ("I _______ watching TV right now; I am doing my homework.", ["isn't", "aren't", "am not", "don't"], 2, "سهل", "With 'I', the negative present progressive is 'I am not' (I'm not).")
        ],
        "tf": [
            ("'I'd like' is the contraction of 'I would like' and is more polite than 'I want'.", True, "سهل", "'I'd like' = 'I would like', used for polite requests and orders."),
            ("The sentence 'He reading a magazine now' is grammatically complete.", False, "متوسط", "It is missing the auxiliary verb 'is': 'He IS reading a magazine now.'")
        ],
        "essay": [
            ("Write 3 sentences imagining what you and two family members are doing right now.", "Right now, I am studying English in my room. My mother is cooking dinner in the kitchen. My brother is reading a book in the living room.", 2)
        ]
    },
    {
        "id": "eng-g1m-t1-exp2",
        "chapter_id": "eng-g1m-t1-c2",
        "number": "EXP 5–8",
        "title": "Expansion Units 5–8: Language Review & Assessment",
        "pages": "pp. 72–77",
        "isAssessment": True,
        "lessonType": "chapter-test",
        "lesson_idea": "Comprehensive end-of-Term-1 review and assessment of Units 5–8 covering have/has, plurals, possessive 's, There is/are, place prepositions, comparatives/superlatives, Present Progressive, and would like (to).",
        "vocabulary": ["Email Pals", "My Neighborhood", "Language Review 5–8", "ongoing activities", "family & home review"],
        "objectives": [
            "Synthesize and apply all grammar and vocabulary from Units 5–8 accurately.",
            "Read 'Email Pals' (p. 74) and answer comprehension questions about family, home, neighborhood, and current activities.",
            "Write a well-structured email to an e-pal describing one's family, house, neighborhood, and ongoing activities."
        ],
        "plan_5es": {
            "engage": "Diagnostic review game covering 4 stations: Family (U5), House (U6), City/Comparatives (U7), and Present Progressive (U8).",
            "explore": "Students complete the Language Review activities on pp. 72–73 and peer-check their answers.",
            "explain": "Clarify high-frequency exam points: 'doesn't have any' (not doesn't has), 'children/men/women/people', 'There is vs. There are', 'and/but/or', '-er than vs. the -est', and 'am/is/are + V-ing'.",
            "elaborate": "Read 'Email Pals' (p. 74) and draft a reply email integrating all four unit themes.",
            "evaluate": "Complete the cumulative Units 5–8 assessment test."
        },
        "summary": {
            "concept": "Expansion Units 5–8 brings together all second-half Term 1 structures so learners can describe their families, homes, neighborhoods, and current activities fluently.",
            "methods": [
                "U5 Recap: have/has, don't/doesn't have any, possessive 's / s', irregular plurals (children, men, women, people).",
                "U6 Recap: There is (singular) / There are (plural); in, on, under, in front of, behind; and / but / or.",
                "U7 Recap: live in (city) / live on (street, floor); next to, between, across from; comparatives (-er/more...than) & superlatives (the -est/the most..., better/the best).",
                "U8 Recap: Present Progressive (am/is/are + V-ing) for right now; would like + noun vs. would like to + verb."
            ],
            "golden_rule": "Read the whole sentence for clues: 'any' fits negatives/questions, 'than' signals comparatives, 'the' signals superlatives, and 'now/Look!' signals Present Progressive!",
            "solved_example": "Comprehensive Item:\n• 'Tariq [doesn't have] [any] brothers, [but] he [has] two sisters. Right now, they [are doing] their homework [in] the living room.'"
        },
        "worksheet": [
            ("1) Correct the three mistakes: 'Sara doesn't has any sisters, and she have two brother.'", "Sara doesn't HAVE any sisters, BUT she HAS two BROTHERS."),
            ("2) Complete: 'The mall is _______ (big) than the bookstore, and it is _______ (popular) hangout in our city.'", "bigger / the most popular."),
            ("3) Complete: 'Right now, Omar _______ (wait) for his friend. He would like _______ (eat) lunch at the food court.'", "is waiting / to eat.")
        ],
        "mcq": [
            ("Does your cousin _______ any children?", ["has", "have", "having", "had"], 1, "سهل", "In questions with 'Does', use the base verb 'have'."),
            ("There are three _______ and five _______ waiting at the bus stop.", ["man / child", "men / children", "mans / childs", "men / childs"], 1, "سهل", "Irregular plurals: man -> men, child -> children."),
            ("There is a nice balcony in our apartment, _______ there isn't a yard.", ["and", "but", "or", "because"], 1, "سهل", "'but' connects two contrasting statements (+ / -)."),
            ("The pharmacy is _______ the bank and the post office, _______ Second Avenue.", ["between / on", "across / in", "next / at", "under / from"], 0, "متوسط", "'between X and Y' + 'on' a street/avenue."),
            ("Al-Faisaliah restaurant has _______ food in the neighborhood!", ["good", "better than", "the best", "more good"], 2, "متوسط", "Superlative of 'good' comparing all places in the neighborhood is 'the best'."),
            ("Listen! Who _______ your brother talking to on his cell phone right now?", ["does", "is", "are", "has"], 1, "متوسط", "Ongoing action ('talking ... right now') with singular 'your brother' uses 'is'."),
            ("I'm hungry. I'd like _______ some pizza for dinner.", ["order", "to order", "ordering", "orders"], 1, "متوسط", "Before a verb ('order'), use 'would like to' ('I'd like to order').")
        ],
        "tf": [
            ("We say 'I live on the second floor' using the preposition 'on'.", True, "سهل", "Floors of a building take 'on' (on the first/second/third floor)."),
            ("After a negative verb like 'There isn't', we join two nouns with 'or': 'There isn't a stove or a fridge.'", True, "متوسط", "'or' is used to list alternatives after negative verbs.")
        ],
        "essay": [
            ("Write a short 4-sentence email to an e-pal telling them about your family, your house, your neighborhood, and what you are doing now.", "Hi Alex, I have two brothers and one sister. We live in a nice house with a small garden in Jeddah. There is a big park across from our house. Right now, I am sitting in my bedroom and writing this email to you!", 2)
        ]
    }
]
