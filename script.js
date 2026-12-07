// ================================================
// CAMPUSCONNECT - MAIN JAVASCRIPT
// ================================================

// LOCAL STORAGE KEYS

const KEY = {
    challenges: "challenges",
    universitySolutions: "universitySolutions",
    universitySelected: "universitySelectedChallenges",
    industryContributions: "industryContributions"
};


// ================================================
// COMMON FUNCTIONS
// ================================================

function readData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Storage error:", error);
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getChallenges() {
    return readData(KEY.challenges);
}

function getUniversitySolutions() {
    return readData(KEY.universitySolutions);
}

function getSelectedUniversityChallenges() {
    return readData(KEY.universitySelected);
}

function getIndustryContributions() {
    return readData(KEY.industryContributions);
}

function selectRole(role) {
    const pages = {
        Citizens: "citizen.html",
        Government: "government.html",
        Universities: "university.html",
        Industries: "industry.html"
    };

    if (pages[role]) {
        localStorage.setItem("selectedRole", role);
        window.location.href = pages[role];
    }
}

function logout() {
    window.location.href = "role.html";
}

function showMessage(id, text, success = true) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = text;
        element.style.color = success ? "green" : "red";
    }
}

function showEmpty(list, text) {
    const p = document.createElement("p");
    p.className = "empty-message";
    p.textContent = text;
    list.appendChild(p);
}

function createChallengeCard(challenge) {
    const card = document.createElement("article");
    card.className = "challenge-card";

    const title = document.createElement("h3");
    title.textContent = challenge.title || "Untitled Challenge";

    const category = document.createElement("p");
    category.textContent = "Category: " + (challenge.category || "Not specified");

    const location = document.createElement("p");
    location.textContent = "Location: " + (challenge.location || "Not specified");

    const description = document.createElement("p");
    description.textContent = challenge.description || "No description available.";

    const status = document.createElement("p");
    status.textContent = "Status: " + (challenge.status || "Submitted");

    card.append(title, category, location, description, status);

    return card;
}


// ================================================
// 1. CITIZEN DASHBOARD
// ================================================

function setupCitizen() {
    const form = document.getElementById("challengeForm");

    if (!form) return;

    displayCitizenChallenges();

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("challengeTitle").value.trim();
        const category = document.getElementById("challengeCategory").value;
        const location = document.getElementById("challengeLocation").value.trim();
        const description = document.getElementById("challengeDescription").value.trim();

        if (!title || !category || !location || !description) {
            showMessage("citizenMessage", "Please complete all fields.", false);
            return;
        }

        const challenges = getChallenges();

        const newChallenge = {
            id: Date.now(),
            title: title,
            category: category,
            location: location,
            description: description,
            status: "Submitted",
            date: new Date().toLocaleDateString()
        };

        challenges.unshift(newChallenge);

        saveData(KEY.challenges, challenges);

        form.reset();

        showMessage("citizenMessage", "Challenge submitted successfully!");

        displayCitizenChallenges();
    });
}

function displayCitizenChallenges() {
    const list = document.getElementById("citizenChallengeList");

    if (!list) return;

    const challenges = getChallenges();

    list.replaceChildren();

    const total = document.getElementById("citizenTotal");
    const progress = document.getElementById("citizenProgress");
    const resolved = document.getElementById("citizenResolved");

    if (total) total.textContent = challenges.length;

    if (progress) {
        progress.textContent = challenges.filter(
            x => x.status === "In Progress"
        ).length;
    }

    if (resolved) {
        resolved.textContent = challenges.filter(
            x => x.status === "Resolved"
        ).length;
    }

    if (challenges.length === 0) {
        showEmpty(list, "No community challenges submitted yet.");
        return;
    }

    challenges.forEach(challenge => {
        list.appendChild(createChallengeCard(challenge));
    });
}


// ================================================
// 2. GOVERNMENT DASHBOARD
// ================================================

function displayGovernmentChallenges() {
    const list = document.getElementById("governmentChallengeList");

    if (!list) return;

    const challenges = getChallenges();

    list.replaceChildren();

    let pending = 0;
    let progress = 0;
    let resolved = 0;

    challenges.forEach(challenge => {

        const status = challenge.status || "Submitted";

        if (status === "Resolved") {
            resolved++;
        } else if (status === "In Progress") {
            progress++;
        } else {
            pending++;
        }

        const card = createChallengeCard(challenge);

        const label = document.createElement("label");
        label.textContent = "Update Challenge Status";

        const dropdown = document.createElement("select");

        const statuses = [
            "Submitted",
            "Under Review",
            "In Progress",
            "Resolved"
        ];

        statuses.forEach(statusValue => {
            const option = document.createElement("option");

            option.value = statusValue;
            option.textContent = statusValue;

            if (statusValue === status) {
                option.selected = true;
            }

            dropdown.appendChild(option);
        });

        dropdown.addEventListener("change", function() {

            const latest = getChallenges();

            const index = latest.findIndex(
                x => String(x.id) === String(challenge.id)
            );

            if (index !== -1) {
                latest[index].status = dropdown.value;

                saveData(KEY.challenges, latest);

                displayGovernmentChallenges();
            }
        });

        card.append(label, dropdown);

        list.appendChild(card);
    });

    if (challenges.length === 0) {
        showEmpty(list, "No citizen challenges submitted yet.");
    }

    document.getElementById("govTotal").textContent = challenges.length;
    document.getElementById("govPending").textContent = pending;
    document.getElementById("govProgress").textContent = progress;
    document.getElementById("govSolved").textContent = resolved;
}


// ================================================
// 3. GOVERNMENT - UNIVERSITY CONTRIBUTIONS
// ================================================

function displayGovernmentUniversitySolutions() {
    const list = document.getElementById("governmentUniversityList");

    if (!list) return;

    const solutions = getUniversitySolutions();

    list.replaceChildren();

    if (solutions.length === 0) {
        showEmpty(list, "No university research contributions submitted yet.");
        return;
    }

    solutions.forEach(solution => {

        const card = document.createElement("article");
        card.className = "challenge-card";

        const title = document.createElement("h3");
        title.textContent = solution.challengeTitle || "Community Challenge";

        const university = document.createElement("p");
        university.textContent = "University: " + solution.universityName;

        const research = document.createElement("p");
        research.textContent = "Research: " + solution.research;

        const date = document.createElement("p");
        date.textContent = "Submitted: " + solution.date;

        card.append(title, university, research, date);

        list.appendChild(card);
    });
}


// ================================================
// 4. GOVERNMENT - INDUSTRY CONTRIBUTIONS
// ================================================

function displayGovernmentIndustryContributions() {
    const list = document.getElementById("governmentIndustryList");

    if (!list) return;

    const contributions = getIndustryContributions();
    const challenges = getChallenges();

    list.replaceChildren();

    if (contributions.length === 0) {
        showEmpty(list, "No industry contributions submitted yet.");
        return;
    }

    contributions.forEach(item => {

        const challenge = challenges.find(
            x => String(x.id) === String(item.challengeId)
        );

        const card = document.createElement("article");
        card.className = "challenge-card";

        const title = document.createElement("h3");
        title.textContent = item.company || "Industry";

        const challengeName = document.createElement("p");
        challengeName.textContent =
            "Challenge: " + (challenge ? challenge.title : item.challengeTitle || "Unavailable");

        const support = document.createElement("p");
        support.textContent = "Support: " + item.support;

        const date = document.createElement("p");
        date.textContent = "Submitted: " + item.date;

        card.append(title, challengeName, support, date);

        list.appendChild(card);
    });
}


// ================================================
// 5. UNIVERSITY DASHBOARD
// ================================================

function displayUniversityChallenges() {

    const list = document.getElementById("universityChallengeList");
    const dropdown = document.getElementById("uniChallenge");

    const challenges = getChallenges();
    const selected = getSelectedUniversityChallenges();

    // Populate dropdown

    if (dropdown) {

        dropdown.replaceChildren();

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select a challenge";

        dropdown.appendChild(defaultOption);

        challenges.forEach(challenge => {

            const option = document.createElement("option");

            option.value = String(challenge.id);
            option.textContent = challenge.title || "Untitled Challenge";

            dropdown.appendChild(option);
        });
    }

    // Statistics

    const total = document.getElementById("uniTotal");
    const selectedCount = document.getElementById("uniSelected");
    const solutionsCount = document.getElementById("uniSolutions");

    if (total) total.textContent = challenges.length;
    if (selectedCount) selectedCount.textContent = selected.length;

    if (solutionsCount) {
        solutionsCount.textContent = getUniversitySolutions().length;
    }

    if (!list) return;

    list.replaceChildren();

    if (challenges.length === 0) {
        showEmpty(list, "No citizen challenges available yet.");
        return;
    }

    challenges.forEach(challenge => {

        const card = createChallengeCard(challenge);

        const button = document.createElement("button");
        button.type = "button";

        const isSelected = selected.some(
            id => String(id) === String(challenge.id)
        );

        button.textContent = isSelected
            ? "Selected ✓"
            : "Work on this challenge";

        if (isSelected) {
            button.style.background = "#15803d";
        }

        button.addEventListener("click", function() {

            let latest = getSelectedUniversityChallenges();

            const exists = latest.some(
                id => String(id) === String(challenge.id)
            );

            if (exists) {
                latest = latest.filter(
                    id => String(id) !== String(challenge.id)
                );
            } else {
                latest.push(challenge.id);
            }

            saveData(KEY.universitySelected, latest);

            displayUniversityChallenges();
        });

        card.appendChild(button);

        list.appendChild(card);
    });
}


function setupUniversity() {

    const form = document.getElementById("universityForm");

    if (!form) return;

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const challengeId = document.getElementById("uniChallenge").value;
        const universityName = document.getElementById("uniName").value.trim();
        const research = document.getElementById("uniResearch").value.trim();

        const challenge = getChallenges().find(
            x => String(x.id) === String(challengeId)
        );

        if (!challenge) {
            showMessage("uniMessage", "Please select a valid challenge.", false);
            return;
        }

        if (!universityName || !research) {
            showMessage("uniMessage", "Please complete all fields.", false);
            return;
        }

        const solutions = getUniversitySolutions();

        solutions.unshift({
            id: Date.now(),
            challengeId: challenge.id,
            challengeTitle: challenge.title,
            universityName: universityName,
            research: research,
            date: new Date().toLocaleDateString()
        });

        saveData(KEY.universitySolutions, solutions);

        form.reset();

        showMessage("uniMessage", "Research solution submitted successfully!");

        displayUniversitySolutions();
        displayUniversityChallenges();
    });
}


function displayUniversitySolutions() {

    const list = document.getElementById("universitySolutionList");

    if (!list) return;

    const solutions = getUniversitySolutions();

    list.replaceChildren();

    if (solutions.length === 0) {
        showEmpty(list, "No research contributions submitted yet.");
        return;
    }

    solutions.forEach(solution => {

        const card = document.createElement("article");
        card.className = "challenge-card";

        const title = document.createElement("h3");
        title.textContent = solution.challengeTitle;

        const university = document.createElement("p");
        university.textContent = "University: " + solution.universityName;

        const research = document.createElement("p");
        research.textContent = "Proposed Solution: " + solution.research;

        const date = document.createElement("p");
        date.textContent = "Submitted: " + solution.date;

        card.append(title, university, research, date);

        list.appendChild(card);
    });
}


// ================================================
// 6. INDUSTRY DASHBOARD
// ================================================

function displayIndustryChallenges() {

    const list = document.getElementById("industryChallengeList");
    const dropdown = document.getElementById("industryChallenge");

    const challenges = getChallenges();

    const total = document.getElementById("industryTotal");

    if (total) {
        total.textContent = challenges.length;
    }

    // Populate industry dropdown independently

    if (dropdown) {

        dropdown.replaceChildren();

        const defaultOption = document.createElement("option");

        defaultOption.value = "";
        defaultOption.textContent = "Select a challenge";

        dropdown.appendChild(defaultOption);

        challenges.forEach(challenge => {

            const option = document.createElement("option");

            option.value = String(challenge.id);
            option.textContent = challenge.title || "Untitled Challenge";

            dropdown.appendChild(option);
        });
    }

    if (!list) return;

    list.replaceChildren();

    if (challenges.length === 0) {
        showEmpty(list, "No community challenges available yet.");
        return;
    }

    challenges.forEach(challenge => {
        list.appendChild(createChallengeCard(challenge));
    });
}


function setupIndustry() {

    const form = document.getElementById("industryForm");

    if (!form) return;

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const challengeId = document.getElementById("industryChallenge").value;
        const company = document.getElementById("industryName").value.trim();
        const support = document.getElementById("industrySupport").value.trim();

        const challenge = getChallenges().find(
            x => String(x.id) === String(challengeId)
        );

        if (!challenge) {
            showMessage("industryMessage", "Please select a valid challenge.", false);
            return;
        }

        if (!company || !support) {
            showMessage("industryMessage", "Please complete all fields.", false);
            return;
        }

        const contributions = getIndustryContributions();

        contributions.unshift({
            id: Date.now(),
            challengeId: challenge.id,
            challengeTitle: challenge.title,
            company: company,
            support: support,
            date: new Date().toLocaleDateString()
        });

        saveData(KEY.industryContributions, contributions);

        form.reset();

        showMessage(
            "industryMessage",
            "Your industry contribution was submitted successfully!"
        );

        displayIndustryContributions();
    });
}


function displayIndustryContributions() {

    const list = document.getElementById("industryContributionList");

    if (!list) return;

    const contributions = getIndustryContributions();
    const challenges = getChallenges();

    const count = document.getElementById("industrySolutions");

    if (count) {
        count.textContent = contributions.length;
    }

    list.replaceChildren();

    if (contributions.length === 0) {
        showEmpty(list, "No industry contributions submitted yet.");
        return;
    }

    contributions.forEach(item => {

        const challenge = challenges.find(
            x => String(x.id) === String(item.challengeId)
        );

        const card = document.createElement("article");
        card.className = "challenge-card";

        const title = document.createElement("h3");
        title.textContent = item.company;

        const challengeName = document.createElement("p");
        challengeName.textContent =
            "Challenge: " + (challenge ? challenge.title : item.challengeTitle || "Challenge unavailable");

        const support = document.createElement("p");
        support.textContent = "Support: " + item.support;

        const date = document.createElement("p");
        date.textContent = "Submitted: " + item.date;

        card.append(title, challengeName, support, date);

        list.appendChild(card);
    });
}


// ================================================
// 7. INITIALIZE ALL DASHBOARDS
// ================================================

document.addEventListener("DOMContentLoaded", function() {

    setupCitizen();

    displayGovernmentChallenges();
    displayGovernmentUniversitySolutions();
    displayGovernmentIndustryContributions();

    displayUniversityChallenges();
    setupUniversity();
    displayUniversitySolutions();

    displayIndustryChallenges();
    setupIndustry();
    displayIndustryContributions();

    console.log("CampusConnect loaded successfully!");
});

// ================================================
// CAMPUSCONNECT - FIVE LANGUAGE SUPPORT
// English, Tamil, Hindi, Malayalam, Telugu
// ================================================

const CAMPUS_LANG_KEY = "campusLanguage";

const CAMPUS_TRANSLATIONS = {
    en: {
        "changeRole": "Change Role",
        "logout": "Logout",
        "citizenPortal": "Citizen Portal",
        "welcomeHeading": "Welcome to CampusConnect",
        "welcomeDescription": "Share community challenges and work together.",
        "challengesSubmitted": "Challenges Submitted",
        "inProgress": "In Progress",
        "resolved": "Resolved",
        "reportChallenge": "Report a Challenge",
        "describeProblem": "Describe the Problem",
        "challengeTitle": "Challenge Title",
        "titlePlaceholder": "Enter challenge title",
        "category": "Category",
        "selectCategory": "Select Category",
        "location": "Location",
        "locationPlaceholder": "Enter location",
        "problemDescription": "Problem Description",
        "problemPlaceholder": "Describe the problem",
        "submitChallenge": "Submit Challenge",
        "communityChallenges": "Community Challenges",

        "Change Role": "Change Role",
        "Logout": "Logout",
        "Submit": "Submit",
        "Submitted": "Submitted",
        "Under Review": "Under Review",
        "In Progress": "In Progress",
        "Resolved": "Resolved",
        "Select a challenge": "Select a challenge",
        "Selected ✓": "Selected ✓",
        "Work on this challenge": "Work on this challenge",
        "Update Challenge Status": "Update Challenge Status",
        "Category: ": "Category: ",
        "Location: ": "Location: ",
        "Status: ": "Status: ",
        "University: ": "University: ",
        "Research: ": "Research: ",
        "Proposed Solution: ": "Proposed Solution: ",
        "Support: ": "Support: ",
        "Challenge: ": "Challenge: ",
        "Submitted: ": "Submitted: ",
        "Please complete all fields.": "Please complete all fields.",
        "Please select a valid challenge.": "Please select a valid challenge.",
        "Challenge submitted successfully!": "Challenge submitted successfully!",
        "Research solution submitted successfully!": "Research solution submitted successfully!",
        "No community challenges submitted yet.": "No community challenges submitted yet.",
        "No citizen challenges submitted yet.": "No citizen challenges submitted yet.",
        "No university research contributions submitted yet.": "No university research contributions submitted yet.",
        "No industry contributions submitted yet.": "No industry contributions submitted yet.",
        "No citizen challenges available yet.": "No citizen challenges available yet.",
        "No research contributions submitted yet.": "No research contributions submitted yet.",
        "No community challenges available yet.": "No community challenges available yet.",
        "Your industry contribution was submitted successfully!": "Your industry contribution was submitted successfully!"
    },

    ta: {
        "changeRole": "பாத்திரத்தை மாற்று",
        "logout": "வெளியேறு",
        "citizenPortal": "குடிமக்கள் தளம்",
        "welcomeHeading": "CampusConnect-க்கு வரவேற்கிறோம்",
        "welcomeDescription": "சமூகப் பிரச்சினைகளைப் பகிர்ந்து ஒன்றாகத் தீர்வு காணுங்கள்.",
        "challengesSubmitted": "சமர்ப்பிக்கப்பட்ட பிரச்சினைகள்",
        "inProgress": "நடைபெறுகிறது",
        "resolved": "தீர்க்கப்பட்டது",
        "reportChallenge": "பிரச்சினையைப் பதிவு செய்",
        "describeProblem": "பிரச்சினையை விவரிக்கவும்",
        "challengeTitle": "பிரச்சினையின் தலைப்பு",
        "titlePlaceholder": "தலைப்பை உள்ளிடவும்",
        "category": "வகை",
        "selectCategory": "வகையைத் தேர்ந்தெடுக்கவும்",
        "location": "இடம்",
        "locationPlaceholder": "இடத்தை உள்ளிடவும்",
        "problemDescription": "பிரச்சினையின் விளக்கம்",
        "problemPlaceholder": "பிரச்சினையை விவரிக்கவும்",
        "submitChallenge": "சமர்ப்பிக்கவும்",
        "communityChallenges": "சமூகப் பிரச்சினைகள்",

        "Change Role": "பாத்திரத்தை மாற்று",
        "Logout": "வெளியேறு",
        "Submit": "சமர்ப்பி",
        "Submitted": "சமர்ப்பிக்கப்பட்டது",
        "Under Review": "மதிப்பாய்வில் உள்ளது",
        "In Progress": "நடைபெறுகிறது",
        "Resolved": "தீர்க்கப்பட்டது",
        "Select a challenge": "பிரச்சினையைத் தேர்ந்தெடுக்கவும்",
        "Selected ✓": "தேர்ந்தெடுக்கப்பட்டது ✓",
        "Work on this challenge": "இந்தப் பிரச்சினையில் பணியாற்று",
        "Update Challenge Status": "பிரச்சினையின் நிலையைப் புதுப்பி",
        "Category: ": "வகை: ",
        "Location: ": "இடம்: ",
        "Status: ": "நிலை: ",
        "University: ": "பல்கலைக்கழகம்: ",
        "Research: ": "ஆராய்ச்சி: ",
        "Proposed Solution: ": "முன்மொழியப்பட்ட தீர்வு: ",
        "Support: ": "ஆதரவு: ",
        "Challenge: ": "பிரச்சினை: ",
        "Submitted: ": "சமர்ப்பிக்கப்பட்டது: ",
        "Please complete all fields.": "அனைத்து விவரங்களையும் நிரப்பவும்.",
        "Please select a valid challenge.": "சரியான பிரச்சினையைத் தேர்ந்தெடுக்கவும்.",
        "Challenge submitted successfully!": "பிரச்சினை வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது!",
        "Research solution submitted successfully!": "ஆராய்ச்சித் தீர்வு வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது!",
        "No community challenges submitted yet.": "இதுவரை சமூகப் பிரச்சினைகள் சமர்ப்பிக்கப்படவில்லை.",
        "No citizen challenges submitted yet.": "இதுவரை குடிமக்கள் பிரச்சினைகள் சமர்ப்பிக்கப்படவில்லை.",
        "No university research contributions submitted yet.": "இதுவரை பல்கலைக்கழக ஆராய்ச்சிப் பங்களிப்புகள் சமர்ப்பிக்கப்படவில்லை.",
        "No industry contributions submitted yet.": "இதுவரை தொழில்துறைப் பங்களிப்புகள் சமர்ப்பிக்கப்படவில்லை.",
        "No citizen challenges available yet.": "இதுவரை குடிமக்கள் பிரச்சினைகள் எதுவும் இல்லை.",
        "No research contributions submitted yet.": "இதுவரை ஆராய்ச்சிப் பங்களிப்புகள் சமர்ப்பிக்கப்படவில்லை.",
        "No community challenges available yet.": "இதுவரை சமூகப் பிரச்சினைகள் எதுவும் இல்லை.",
        "Your industry contribution was submitted successfully!": "உங்கள் தொழில்துறைப் பங்களிப்பு வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது!"
    },

    hi: {
        "changeRole": "भूमिका बदलें",
        "logout": "लॉग आउट",
        "citizenPortal": "नागरिक पोर्टल",
        "welcomeHeading": "CampusConnect में आपका स्वागत है",
        "welcomeDescription": "सामुदायिक समस्याएँ साझा करें और मिलकर समाधान खोजें।",
        "challengesSubmitted": "जमा की गई समस्याएँ",
        "inProgress": "प्रगति पर",
        "resolved": "हल किया गया",
        "reportChallenge": "समस्या दर्ज करें",
        "describeProblem": "समस्या का विवरण दें",
        "challengeTitle": "समस्या का शीर्षक",
        "titlePlaceholder": "शीर्षक दर्ज करें",
        "category": "श्रेणी",
        "selectCategory": "श्रेणी चुनें",
        "location": "स्थान",
        "locationPlaceholder": "स्थान दर्ज करें",
        "problemDescription": "समस्या का विवरण",
        "problemPlaceholder": "समस्या का वर्णन करें",
        "submitChallenge": "जमा करें",
        "communityChallenges": "सामुदायिक समस्याएँ",

        "Change Role": "भूमिका बदलें",
        "Logout": "लॉग आउट",
        "Submit": "जमा करें",
        "Submitted": "जमा किया गया",
        "Under Review": "समीक्षाधीन",
        "In Progress": "प्रगति पर",
        "Resolved": "हल किया गया",
        "Select a challenge": "समस्या चुनें",
        "Selected ✓": "चयनित ✓",
        "Work on this challenge": "इस समस्या पर काम करें",
        "Update Challenge Status": "समस्या की स्थिति अपडेट करें",
        "Category: ": "श्रेणी: ",
        "Location: ": "स्थान: ",
        "Status: ": "स्थिति: ",
        "University: ": "विश्वविद्यालय: ",
        "Research: ": "अनुसंधान: ",
        "Proposed Solution: ": "प्रस्तावित समाधान: ",
        "Support: ": "सहायता: ",
        "Challenge: ": "समस्या: ",
        "Submitted: ": "जमा किया गया: ",
        "Please complete all fields.": "कृपया सभी फ़ील्ड भरें।",
        "Please select a valid challenge.": "कृपया सही समस्या चुनें।",
        "Challenge submitted successfully!": "समस्या सफलतापूर्वक जमा की गई!",
        "Research solution submitted successfully!": "अनुसंधान समाधान सफलतापूर्वक जमा किया गया!",
        "No community challenges submitted yet.": "अभी तक कोई सामुदायिक समस्या जमा नहीं की गई है।",
        "No citizen challenges submitted yet.": "अभी तक नागरिकों की कोई समस्या जमा नहीं की गई है।",
        "No university research contributions submitted yet.": "अभी तक विश्वविद्यालय का कोई शोध योगदान जमा नहीं किया गया है।",
        "No industry contributions submitted yet.": "अभी तक उद्योग का कोई योगदान जमा नहीं किया गया है।",
        "No citizen challenges available yet.": "अभी तक नागरिकों की कोई समस्या उपलब्ध नहीं है।",
        "No research contributions submitted yet.": "अभी तक कोई शोध योगदान जमा नहीं किया गया है।",
        "No community challenges available yet.": "अभी तक कोई सामुदायिक समस्या उपलब्ध नहीं है।",
        "Your industry contribution was submitted successfully!": "आपका उद्योग योगदान सफलतापूर्वक जमा किया गया!"
    },

    ml: {
        "changeRole": "റോൾ മാറ്റുക",
        "logout": "പുറത്തുകടക്കുക",
        "citizenPortal": "പൗരന്മാരുടെ പോർട്ടൽ",
        "welcomeHeading": "CampusConnect-ലേക്ക് സ്വാഗതം",
        "welcomeDescription": "സാമൂഹിക പ്രശ്നങ്ങൾ പങ്കുവെച്ച് ഒരുമിച്ച് പരിഹാരം കണ്ടെത്തുക.",
        "challengesSubmitted": "സമർപ്പിച്ച പ്രശ്നങ്ങൾ",
        "inProgress": "പുരോഗതിയിൽ",
        "resolved": "പരിഹരിച്ചു",
        "reportChallenge": "ഒരു പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക",
        "describeProblem": "പ്രശ്നം വിവരിക്കുക",
        "challengeTitle": "പ്രശ്നത്തിന്റെ തലക്കെട്ട്",
        "titlePlaceholder": "തലക്കെട്ട് നൽകുക",
        "category": "വിഭാഗം",
        "selectCategory": "വിഭാഗം തിരഞ്ഞെടുക്കുക",
        "location": "സ്ഥലം",
        "locationPlaceholder": "സ്ഥലം നൽകുക",
        "problemDescription": "പ്രശ്നത്തിന്റെ വിവരണം",
        "problemPlaceholder": "പ്രശ്നം വിവരിക്കുക",
        "submitChallenge": "സമർപ്പിക്കുക",
        "communityChallenges": "സാമൂഹിക പ്രശ്നങ്ങൾ",

        "Change Role": "റോൾ മാറ്റുക",
        "Logout": "പുറത്തുകടക്കുക",
        "Submit": "സമർപ്പിക്കുക",
        "Submitted": "സമർപ്പിച്ചു",
        "Under Review": "പരിശോധനയിൽ",
        "In Progress": "പുരോഗതിയിൽ",
        "Resolved": "പരിഹരിച്ചു",
        "Select a challenge": "ഒരു പ്രശ്നം തിരഞ്ഞെടുക്കുക",
        "Selected ✓": "തിരഞ്ഞെടുത്തു ✓",
        "Work on this challenge": "ഈ പ്രശ്നത്തിൽ പ്രവർത്തിക്കുക",
        "Update Challenge Status": "പ്രശ്നത്തിന്റെ നില പുതുക്കുക",
        "Category: ": "വിഭാഗം: ",
        "Location: ": "സ്ഥലം: ",
        "Status: ": "നില: ",
        "University: ": "സർവകലാശാല: ",
        "Research: ": "ഗവേഷണം: ",
        "Proposed Solution: ": "നിർദ്ദേശിച്ച പരിഹാരം: ",
        "Support: ": "പിന്തുണ: ",
        "Challenge: ": "പ്രശ്നം: ",
        "Submitted: ": "സമർപ്പിച്ചത്: ",
        "Please complete all fields.": "എല്ലാ ഫീൽഡുകളും പൂരിപ്പിക്കുക.",
        "Please select a valid challenge.": "ശരിയായ പ്രശ്നം തിരഞ്ഞെടുക്കുക.",
        "Challenge submitted successfully!": "പ്രശ്നം വിജയകരമായി സമർപ്പിച്ചു!",
        "Research solution submitted successfully!": "ഗവേഷണ പരിഹാരം വിജയകരമായി സമർപ്പിച്ചു!",
        "No community challenges submitted yet.": "ഇതുവരെ സാമൂഹിക പ്രശ്നങ്ങളൊന്നും സമർപ്പിച്ചിട്ടില്ല.",
        "No citizen challenges submitted yet.": "ഇതുവരെ പൗരന്മാരുടെ പ്രശ്നങ്ങളൊന്നും സമർപ്പിച്ചിട്ടില്ല.",
        "No university research contributions submitted yet.": "ഇതുവരെ സർവകലാശാലാ ഗവേഷണ സംഭാവനകളൊന്നും സമർപ്പിച്ചിട്ടില്ല.",
        "No industry contributions submitted yet.": "ഇതുവരെ വ്യവസായ സംഭാവനകളൊന്നും സമർപ്പിച്ചിട്ടില്ല.",
        "No citizen challenges available yet.": "ഇതുവരെ പൗരന്മാരുടെ പ്രശ്നങ്ങളൊന്നും ലഭ്യമല്ല.",
        "No research contributions submitted yet.": "ഇതുവരെ ഗവേഷണ സംഭാവനകളൊന്നും സമർപ്പിച്ചിട്ടില്ല.",
        "No community challenges available yet.": "ഇതുവരെ സാമൂഹിക പ്രശ്നങ്ങളൊന്നും ലഭ്യമല്ല.",
        "Your industry contribution was submitted successfully!": "നിങ്ങളുടെ വ്യവസായ സംഭാവന വിജയകരമായി സമർപ്പിച്ചു!"
    },

    te: {
        "changeRole": "పాత్రను మార్చండి",
        "logout": "లాగ్ అవుట్",
        "citizenPortal": "పౌరుల పోర్టల్",
        "welcomeHeading": "CampusConnect కు స్వాగతం",
        "welcomeDescription": "సమాజ సమస్యలను పంచుకొని కలిసి పరిష్కారాలను కనుగొనండి.",
        "challengesSubmitted": "సమర్పించిన సమస్యలు",
        "inProgress": "పురోగతిలో ఉంది",
        "resolved": "పరిష్కరించబడింది",
        "reportChallenge": "సమస్యను నివేదించండి",
        "describeProblem": "సమస్యను వివరించండి",
        "challengeTitle": "సమస్య శీర్షిక",
        "titlePlaceholder": "శీర్షికను నమోదు చేయండి",
        "category": "వర్గం",
        "selectCategory": "వర్గాన్ని ఎంచుకోండి",
        "location": "ప్రదేశం",
        "locationPlaceholder": "ప్రదేశాన్ని నమోదు చేయండి",
        "problemDescription": "సమస్య వివరణ",
        "problemPlaceholder": "సమస్యను వివరించండి",
        "submitChallenge": "సమర్పించండి",
        "communityChallenges": "సమాజ సమస్యలు",

        "Change Role": "పాత్రను మార్చండి",
        "Logout": "లాగ్ అవుట్",
        "Submit": "సమర్పించండి",
        "Submitted": "సమర్పించబడింది",
        "Under Review": "పరిశీలనలో ఉంది",
        "In Progress": "పురోగతిలో ఉంది",
        "Resolved": "పరిష్కరించబడింది",
        "Select a challenge": "సమస్యను ఎంచుకోండి",
        "Selected ✓": "ఎంచుకోబడింది ✓",
        "Work on this challenge": "ఈ సమస్యపై పని చేయండి",
        "Update Challenge Status": "సమస్య స్థితిని నవీకరించండి",
        "Category: ": "వర్గం: ",
        "Location: ": "ప్రదేశం: ",
        "Status: ": "స్థితి: ",
        "University: ": "విశ్వవిద్యాలయం: ",
        "Research: ": "పరిశోధన: ",
        "Proposed Solution: ": "ప్రతిపాదిత పరిష్కారం: ",
        "Support: ": "మద్దతు: ",
        "Challenge: ": "సమస్య: ",
        "Submitted: ": "సమర్పించిన తేదీ: ",
        "Please complete all fields.": "దయచేసి అన్ని వివరాలను పూరించండి.",
        "Please select a valid challenge.": "దయచేసి సరైన సమస్యను ఎంచుకోండి.",
        "Challenge submitted successfully!": "సమస్య విజయవంతంగా సమర్పించబడింది!",
        "Research solution submitted successfully!": "పరిశోధన పరిష్కారం విజయవంతంగా సమర్పించబడింది!",
        "No community challenges submitted yet.": "ఇంకా సమాజ సమస్యలు ఏవీ సమర్పించబడలేదు.",
        "No citizen challenges submitted yet.": "ఇంకా పౌరుల సమస్యలు ఏవీ సమర్పించబడలేదు.",
        "No university research contributions submitted yet.": "ఇంకా విశ్వవిద్యాలయ పరిశోధన సహకారాలు సమర్పించబడలేదు.",
        "No industry contributions submitted yet.": "ఇంకా పరిశ్రమ సహకారాలు సమర్పించబడలేదు.",
        "No citizen challenges available yet.": "ఇంకా పౌరుల సమస్యలు అందుబాటులో లేవు.",
        "No research contributions submitted yet.": "ఇంకా పరిశోధన సహకారాలు సమర్పించబడలేదు.",
        "No community challenges available yet.": "ఇంకా సమాజ సమస్యలు అందుబాటులో లేవు.",
        "Your industry contribution was submitted successfully!": "మీ పరిశ్రమ సహకారం విజయవంతంగా సమర్పించబడింది!"
    }
};

// Keep original text so changing languages works repeatedly.
const campusOriginalText = new WeakMap();
const campusOriginalAttributes = new WeakMap();

function campusTranslate(value) {
    const language = localStorage.getItem(CAMPUS_LANG_KEY) || "en";
    const dictionary = CAMPUS_TRANSLATIONS[language] || CAMPUS_TRANSLATIONS.en;

    return dictionary[value] || value;
}

function campusApplyTranslations() {
    const language = localStorage.getItem(CAMPUS_LANG_KEY) || "en";
    const dictionary = CAMPUS_TRANSLATIONS[language] || CAMPUS_TRANSLATIONS.en;

    // Translate elements using data-i18n.
    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.getAttribute("data-i18n");
        if (dictionary[key]) {
            element.textContent = dictionary[key];
        }
    });

    // Translate placeholders.
    document.querySelectorAll("[placeholder]").forEach(element => {
        if (!campusOriginalAttributes.has(element)) {
            campusOriginalAttributes.set(element, element.getAttribute("placeholder"));
        }

        const original = campusOriginalAttributes.get(element);
        element.setAttribute("placeholder", dictionary[original] || original);
    });

    // Translate ordinary UI text without changing user-entered content.
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
    );

    let node;

    while ((node = walker.nextNode())) {
        const parent = node.parentElement;

        if (!parent) continue;
        if (parent.closest("script, style, textarea, input, option[data-user-content]")) continue;
        if (parent.closest("[data-i18n]")) continue;

        if (!campusOriginalText.has(node)) {
            campusOriginalText.set(node, node.nodeValue);
        }

        const original = campusOriginalText.get(node);
        const trimmed = original.trim();

        if (!trimmed) continue;

        let translated = dictionary[trimmed];

        // Handle labels that are followed by dynamic user data.
        if (!translated) {
            const prefixes = [
                "Category: ",
                "Location: ",
                "Status: ",
                "University: ",
                "Research: ",
                "Proposed Solution: ",
                "Support: ",
                "Challenge: ",
                "Submitted: "
            ];

            for (const prefix of prefixes) {
                if (trimmed.startsWith(prefix)) {
                    translated = (dictionary[prefix] || prefix) + trimmed.slice(prefix.length);
                    break;
                }
            }
        }

        if (translated) {
            const leading = original.match(/^\s*/)?.[0] || "";
            const trailing = original.match(/\s*$/)?.[0] || "";
            node.nodeValue = leading + translated + trailing;
        } else {
            node.nodeValue = original;
        }
    }
}

function changeLanguage(language) {
    if (!CAMPUS_TRANSLATIONS[language]) return;

    localStorage.setItem(CAMPUS_LANG_KEY, language);
    campusApplyTranslations();

    const selector = document.getElementById("languageSelect");
    if (selector) selector.value = language;
}

// Initialize language selector and translations.
document.addEventListener("DOMContentLoaded", function() {
    const savedLanguage = localStorage.getItem(CAMPUS_LANG_KEY) || "en";
    const selector = document.getElementById("languageSelect");

    if (selector) {
        selector.value = savedLanguage;

        selector.addEventListener("change", function() {
            changeLanguage(this.value);
        });
    }

    campusApplyTranslations();

    // Re-translate UI text added later by JavaScript.
    const campusObserver = new MutationObserver(function() {
        campusApplyTranslations();
    });

    campusObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
});
