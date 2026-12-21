function pickSingleFileAsync(acceptTypes = "*") {
    return new Promise(function(resolve) {
        const fileInput = document.createElement("input");
        fileInput.classList.add("hidden");
        fileInput.type = "file";
        fileInput.accept = acceptTypes;
        fileInput.onchange = async function() {
            const files = Array.from(this.files);
            if (files.length == 0)
                return resolve(null);
            resolve(files[0]);
            fileInput.remove();
        }
        document.querySelector("body").append(fileInput);
        fileInput.click();
    });
}