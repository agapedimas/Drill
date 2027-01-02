class CourseList {
    id;
    #isEditingAllowed = false;
    #isClickableForActions = true;
    #endpoint = "/api/course";
    #sectionsElement;
    
    constructor(id, isClickableForActions, isEditingAllowed) {
        if (typeof id !== "string")
            throw new Error("Component must have ID string.");
        else
            this.id = id;

        if (typeof isClickableForActions !== "boolean")
            throw new Error("The argument of 'isClickableForActions' must be a Boolean.");
        else
            this.#isClickableForActions = isClickableForActions;

        if (typeof isEditingAllowed !== "boolean")
            throw new Error("The argument of 'isEditingAllowed' must be a Boolean.");
        else 
            this.#isEditingAllowed = isEditingAllowed;

        this.#sectionsElement = document.getElementById(this.id + "Sections");
    }

    #fetchItems() {
        return new Promise(async (resolve) => {
            try {
                const response = await fetchApi(this.#endpoint);
                resolve(response.data.courses);
            }
            catch(error) {
                console.error(error);
                resolve([]);
            }
        })
    }
    
    #resetAndAppendItems(itemsData) {
        for (const itemData of itemsData) {
            const itemElement = this.#renderItem(itemData);
            this.#addItemToGroup(itemData.semester, itemElement, this.#sectionsElement);
        }
    }
    
    #addItemToGroup(groupId, itemElement) {
        const groupElements = [...this.#sectionsElement.children];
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
            matchedGroupElement = this.#renderGroup(groupId);
            this.#sectionsElement.append(matchedGroupElement);
        }
    
        const listGridElement = matchedGroupElement.children[0];
        listGridElement.append(itemElement);
    }
    
    #renderItem(itemData) {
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

        if (this.#isClickableForActions) {
            itemElement.setAttribute("ad-goto", "/courses/" + itemData.id);
        }
    
        return itemElement;
    }
    
    #renderGroup(groupId) {
        const listElement = document.createElement("div");
        listElement.classList.add("list-grid");
    
        const groupElement = document.createElement("section");
        groupElement.setAttribute("ad-header", translations["course.semester.with_value.title"].format(groupId));
        groupElement.dataset.id = groupId;
        groupElement.append(listElement);
    
        return groupElement;
    }
    
    async refresh() {
        this.#sectionsElement.classList.add("loading");
        const items = await this.#fetchItems();
        this.#resetAndAppendItems(items, this.#sectionsElement);
        this.#sectionsElement.classList.remove("loading");
    }

    setEndpoint(url) {
        this.#endpoint = url;
    }
}

window.CourseList = CourseList;