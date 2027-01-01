const endpoint = "/api/course";

function fetchItems() {
    return new Promise(async function(resolve) {
        try {
            const response = await fetchApi(endpoint);
            resolve(response.data.courses);
        }
        catch(error) {
            console.error(error);
            resolve([]);
        }
    })
}

function resetAndAppendItems(itemsData, sectionsElement) {
    for (const itemData of itemsData) {
        const itemElement = renderItem(itemData);
        addItemToGroup(itemData.semester, itemElement, sectionsElement);
    }
}

function addItemToGroup(groupId, itemElement, sectionsElement) {
    const groupElements = [...sectionsElement.children];
    let matchedGroupElement = null;

    // Find matching group
    for (const groupElement of groupElements) {
        if (groupElement.dataset.id == groupId) {
            matchedGroupElement = groupElement;
            break;
        }
    }

    // If group doesn't exist, create a new one
    if (matchedGroupElement === null) {
        matchedGroupElement = renderGroup(groupId);
        sectionsElement.append(matchedGroupElement);
    }

    const listGridElement = matchedGroupElement.children[0];
    listGridElement.append(itemElement);
}

function renderItem(itemData) {
    const bannerElement = document.createElement("img");
    bannerElement.classList.add("banner");
    bannerElement.src = "/banner/" + itemData.id + "/" + itemData.bannerId;

    const idElement = document.createElement("span");
    idElement.classList.add("id");
    idElement.innerText = itemData.id;

    const nameElement = document.createElement("span");
    nameElement.classList.add("name");
    nameElement.innerText = itemData.name;

    const descriptionElement = document.createElement("span");
    descriptionElement.classList.add("description");
    descriptionElement.innerText = itemData.description;

    const hoverElement = document.createElement("div");
    hoverElement.classList.add("hover");

    const itemElement = document.createElement("div");
    itemElement.classList.add("item");
    itemElement.append(bannerElement, idElement, nameElement, descriptionElement, hoverElement);

    return itemElement;
}

function renderGroup(groupId) {
    const listElement = document.createElement("div");
    listElement.classList.add("list-grid");

    const groupElement = document.createElement("section");
    groupElement.setAttribute("ad-header", "Semester " + groupId);
    groupElement.dataset.id = groupId;
    groupElement.append(listElement);

    return groupElement;
}

async function refreshList(listId) {
    const sectionsElement = document.getElementById(listId + "Sections");
    sectionsElement.classList.add("loading");
    const items = await fetchItems();
    resetAndAppendItems(items, sectionsElement);
    sectionsElement.classList.remove("loading");
}

window.refreshCourses = refreshList;