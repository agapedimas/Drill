window.addEventListener("resize", handleActivityResize);

let assignedSections = [];
let lastWindowWidth = 0;

function handleActivityResize() {
    if (assignedSections.length === 0)
        return;

    if (window.innerWidth >= 1140) {
        if (lastWindowWidth >= 1140)
            return;
        lastWindowWidth = window.innerWidth;
        
        if (assignedSections[0].parentNode == secondaryActivity)
            return;
        
        mainActivity.navigateTo(0, true);
        secondaryActivity.innerHTML = null;
        for (const assignedSection of assignedSections)
            secondaryActivity.append(assignedSection);
        secondaryActivity.navigateTo(0, true);
    }
    else {
        if (lastWindowWidth < 1140)
            return;
        lastWindowWidth = window.innerWidth;

        if (assignedSections[0].parentNode == mainActivity)
            return;

        for (const assignedSection of assignedSections)
            mainActivity.append(assignedSection);
        mainActivity.navigateTo(0, true);
    }
}

function setSectionAsSecondActivity(...sectionElements) {
    assignedSections = sectionElements;
    handleActivityResize();
}

window.setSectionAsSecondActivity = setSectionAsSecondActivity;