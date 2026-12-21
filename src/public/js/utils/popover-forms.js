class PopOverForm {
    #isLoading = false;

    constructor(fields = [], finalButton, cancelButton, popoverElement) {
        const form = this;

        this.fields = fields;
        this.finalButton = finalButton;
        this.cancelButton = cancelButton;
        this.popoverElement = popoverElement;

        this.cancelButton.onclick = o => this.popoverElement.close();

        this.finalButton.onaction = this.finalButton.onclick;
        this.finalButton.onclick = o => this.#onFinalButtonClick();

        Object.defineProperty(
            this.finalButton,
            "onclick", 
            {
                get() {
                    return this.#onFinalButtonClick;
                },
                set(value) {
                    form.finalButton.onaction = value;
                }
            }
        )

        this.#initializeField();

        this.popoverElement.onopened = function() {
            form.#checkFinalButtonState();
            form.activate();
        }
    }

    #initializeField() {
        for (let i = 0; i < this.fields.length; i++) {
            const form = this;
            const currentFieldElement = this.fields[i]?.fieldElement;
            const nextFieldElement = this.fields[i+1]?.fieldElement;
            const currentErrorElement = this.fields[i]?.errorElement;

            if (currentFieldElement) {
                if (currentFieldElement.tagName == "INPUT" || currentFieldElement.tagName == "TEXTAREA") {
                    if (currentFieldElement.type == "tel")
                        registerPhoneInput(currentFieldElement);
                    else if (currentFieldElement.getAttribute("ad-type") == "otp")
                        registerOtpInput(currentFieldElement);
                    else if (currentFieldElement.getAttribute("ad-type") == "nik")
                        registerNikInput(currentFieldElement);

                    currentFieldElement.addEventListener("keydown", function(event) {
                        if (event.key == "Enter") {
                            if (nextFieldElement == null)
                                form.finalButton.click();
                            else
                                nextFieldElement.focus();
                        }
                    });
                    
                    currentFieldElement.addEventListener("blur", function() {
                        if (currentErrorElement == null)
                            return;
        
                        if (currentFieldElement.validityStatus !== "OK")
                            currentErrorElement.classList.remove("hidden");
                        else
                            currentErrorElement.classList.add("hidden");
                    });
                }
                
                currentFieldElement.addEventListener("change", o => this.#checkFinalButtonState());
                currentFieldElement.addEventListener("input", o => this.#checkFinalButtonState());
                currentFieldElement.addEventListener("blur", o => this.#checkFinalButtonState());
            }
        }
    }

    clearFields() {
        for (let i = 0; i < this.fields.length; i++) {
            const currentFieldElement = this.fields[i]?.fieldElement;
            if (currentFieldElement)
                currentFieldElement.value = "";
        }
    }

    clearErrors() {
        for (let i = 0; i < this.fields.length; i++) {
            const currentErrorElement = this.fields[i]?.errorElement;
            if (currentErrorElement)
                currentErrorElement.classList.add("hidden");
        }
    }

    async #onFinalButtonClick() {
        // Check for validity first
        this.#checkFinalButtonState();
        if (this.finalButton.disabled == true)
            return;

        // Disable all inputs
        this.#setLoadingState(true);
        this.clearErrors();
        const isSuccess = await this.finalButton.onaction();

        if (isSuccess === false) {
            this.#setLoadingState(false);
            this.#checkFinalButtonState();
            this.activate();
        }
        else {
            this.popoverElement.close(true);
            this.#setLoadingState(false);
            this.#checkFinalButtonState();
        }
    }

    #setLoadingState(isLoading = false) {
        this.#isLoading = isLoading;
        this.popoverElement.isloading = isLoading;
        this.popoverElement.iscloseable = !isLoading;
        this.cancelButton.disabled = isLoading;
        this.finalButton.disabled = isLoading;

        for (const field of this.fields)
            if (field.fieldElement)
                field.fieldElement.disabled = isLoading;
    }

    #checkFieldValidity(fieldElement, errorElement) {
        let validityStatus = "OK";

        if (fieldElement.type == "email") {
            validityStatus = InputValidator.checkEmail(fieldElement.value);
            if (errorElement)
                errorElement.innerHTML = INPUT_VALIDATOR_ERRORS.email[validityStatus];
        }
        else if (fieldElement.getAttribute("ad-type") == "confirmpassword") {
            validityStatus = passwordInput.value == fieldElement.value ? "OK" : "NOT_MATCH";
            if (errorElement)
                errorElement.innerHTML = INPUT_VALIDATOR_ERRORS.passwordconfirm[validityStatus];
        }
        else if (fieldElement.type == "password") {
            validityStatus = InputValidator.checkPassword(fieldElement.value);
            if (errorElement)
                errorElement.innerHTML = INPUT_VALIDATOR_ERRORS.password[validityStatus];
        }
        else if (fieldElement.getAttribute("ad-type") == "name") {
            validityStatus = InputValidator.checkEntityName(fieldElement.value);
            if (errorElement)
                errorElement.innerHTML = INPUT_VALIDATOR_ERRORS.fullname[validityStatus];
        }
        else if (fieldElement.getAttribute("ad-type") == "id") {
            validityStatus = InputValidator.checkId(fieldElement.value);
            if (errorElement)
                errorElement.innerHTML = INPUT_VALIDATOR_ERRORS.fullname[validityStatus];
        }
        
        return validityStatus;
    }

    #checkFinalButtonState() {
        if (this.#isLoading == true)
            return;

        let isValid = true;

        for (const field of this.fields) {
            const fieldElement = field.fieldElement;
            const errorElement = field.errorElement;

            if (fieldElement) {
                if (fieldElement.tagName == "INPUT" || fieldElement.tagName == "TEXTAREA") {
                    if (fieldElement.value.trim() == "")
                        isValid = false;
                    else if (fieldElement.required && fieldElement.checked == false)
                        isValid = false;
                }
                else if (fieldElement.tagName == "SELECT") {
                    if (fieldElement.value.trim() == "")
                        isValid = false;
                }
                else {
                    if (fieldElement.classList.contains("filled") == false)
                        isValid = false;
                }

                if (errorElement) {
                    fieldElement.validityStatus = this.#checkFieldValidity(fieldElement, errorElement);
                    if (fieldElement.validityStatus === "OK")
                        errorElement.classList.add("hidden");
                    else
                        isValid = false;
                }
            }
        }

        this.finalButton.disabled = isValid == false;
    }

    activate() {
        if (this.fields[0])
            this.fields[0].fieldElement.focus();
    }
}