$(document).ready(function() {
    // 1. Session Memory (No localStorage)
    let books = [];
    let history = [];
    let currentUser = null;

    // 2. User Registration with Validation
    $("#btnRegister").on("click", function() {
        let name = $("#txtName").val().trim();
        let role = $("#selRoles").val();

        if (name !== "") {
            currentUser = { userName: name, userRole: role };
            $("#displayUser").text(name + " (" + role + ")");
            $("#txtName").val("");
            alert("Success: User " + name + " is now active.");
        } else {
            alert("Error: Name field cannot be empty!");
        }
    });

    // 3. Add or Update Book Logic
    $("#btnAddBook").on("click", function() {
        let title = $("#txtTitle").val().trim();
        let author = $("#txtAuthor").val().trim();
        let cat = $("#selCategory").val();
        let editIdx = $(this).attr("data-edit-idx");

        if (title === "" || author === "") {
            alert("Error: Please provide both Title and Author!");
            return;
        }

        if (editIdx !== undefined) {
            // Update Existing
            books[editIdx].bookTitle = title;
            books[editIdx].bookAuthor = author;
            books[editIdx].bookCategory = cat;
            $(this).text("Add Book").removeAttr("data-edit-idx");
            alert("Book record updated.");
        } else {
            // Add New (Check for duplicates)
            let exists = books.some(b => b.bookTitle.toLowerCase() === title.toLowerCase());
            if (exists) {
                alert("Error: This book title already exists!");
                return;
            }
            books.push({
                bookTitle: title,
                bookAuthor: author,
                bookCategory: cat,
                status: "Available"
            });
        }
        displayBooks();
        $("#txtTitle").val(""); $("#txtAuthor").val("");
    });

    // 4. Display Inventory Function
    function displayBooks() {
        let list = $("#bookList");
        list.empty();

        if (books.length === 0) {
            list.append("<tr><td colspan='5' style='text-align:center;'>No books in inventory.</td></tr>");
        } else {
            $.each(books, function(i, item) {
                let sClass = (item.status == "Available") ? "status-available" : "status-borrowed";
                list.append("<tr>" +
                    "<td>" + item.bookTitle + "</td>" +
                    "<td>" + item.bookAuthor + "</td>" +
                    "<td>" + item.bookCategory + "</td>" +
                    "<td class='" + sClass + "'>" + item.status + "</td>" +
                    "<td>" +
                        "<button class='btnBorrow' data-i='" + i + "'>" + (item.status == "Available" ? "Borrow" : "Return") + "</button> " +
                        "<button class='btnEdit' data-i='" + i + "'>Edit</button> " +
                        "<button class='btnDelete' data-i='" + i + "' style='background-color:#ff4d4d; color:white;'>Delete</button>" +
                    "</td></tr>");
            });
        }
    }

    // 5. Transaction: Borrow/Return with Tracking
    $(document).on("click", ".btnBorrow", function() {
        if (!currentUser) {
            alert("Error: You must register a user first before performing transactions!");
            return;
        }

        let i = $(this).attr("data-i");
        let action = (books[i].status == "Available") ? "Borrowed" : "Returned";
        books[i].status = (books[i].status == "Available") ? "Borrowed" : "Available";

        // Log transaction with current user's name
        history.push({
            user: currentUser.userName,
            title: books[i].bookTitle,
            action: action,
            time: new Date().toLocaleString()
        });

        displayBooks();
        displayHistory();
    });

    function displayHistory() {
        let hList = $("#historyList");
        hList.empty();
        $.each(history, function(i, log) {
            hList.append("<tr>" +
                "<td>" + log.user + "</td>" +
                "<td>" + log.title + "</td>" +
                "<td>" + log.action + "</td>" +
                "<td>" + log.time + "</td>" +
            "</tr>");
        });
    }

    // 6. Delete, Edit, and Clear All Functions
    $(document).on("click", ".btnDelete", function() {
        if (confirm("Delete this book?")) {
            books.splice($(this).attr("data-i"), 1);
            displayBooks();
        }
    });

    $(document).on("click", ".btnEdit", function() {
        let i = $(this).attr("data-i");
        $("#txtTitle").val(books[i].bookTitle);
        $("#txtAuthor").val(books[i].bookAuthor);
        $("#selCategory").val(books[i].bookCategory);
        $("#btnAddBook").text("Update Record").attr("data-edit-idx", i);
    });

    // 1. Validation for Clear All Inventory
    $("#btnClearInventory").on("click", function() {
        try {
            // Error Handling: I-check kung may laman ba ang inventory
            if (books.length === 0) {
                throw "Inventory is already empty!";
            }

            // Validation: Confirmation dialog
            let firstCheck = confirm("WARNING: This will delete ALL books in your inventory. Are you sure?");
            if (firstCheck) {
                let secondCheck = confirm("FINAL CHECK: Are you REALLY sure? This cannot be undone.");
                if (secondCheck) {
                    books = []; // Clear the array
                    displayBooks(); // Refresh UI
                    alert("System: Inventory has been wiped out successfully.");
                }
            }
        } catch (err) {
            alert("Action Denied: " + err);
        }
    });

    // 2. Validation for Clear History Log
    $("#btnClearHistory").on("click", function() {
        try {
            // Error Handling: I-check kung may history na ba
            if (history.length === 0) {
                throw "History log is already clear.";
            }

            // Validation: Confirmation dialog
            if (confirm("Are you sure you want to permanently delete all transaction logs?")) {
                history = []; // Clear the array
                displayHistory(); // Refresh UI
                alert("System: History logs have been cleared.");
            }
        } catch (err) {
            alert("Action Denied: " + err);
        }
    });

    // 7. Search Filter
    $("#txtSearch").on("keyup", function() {
        let val = $(this).val().toLowerCase();
        $("#bookList tr").filter(function() {
            $(this).toggle($(this).text().toLowerCase().indexOf(val) > -1);
        });
    });
});