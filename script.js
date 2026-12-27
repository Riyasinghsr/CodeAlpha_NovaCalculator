// =================================
// 1. STANDARD CALCULATOR BUTTONS
// =================================

const standardButtons = [
    { label: "AC", type: "function" },
    { label: "DEL", type: "function" },
    { label: "%", type: "function" },
    { label: "÷", type: "operator" },

    { label: "7", type: "number" },
    { label: "8", type: "number" },
    { label: "9", type: "number" },
    { label: "×", type: "operator" },

    { label: "4", type: "number" },
    { label: "5", type: "number" },
    { label: "6", type: "number" },
    { label: "−", type: "operator" },

    { label: "1", type: "number" },
    { label: "2", type: "number" },
    { label: "3", type: "number" },
    { label: "+", type: "operator" },

    { label: "±", type: "function" },
    { label: "0", type: "number" },
    { label: ".", type: "number" },
    { label: "=", type: "equals" }
];

// =================================
// SCIENTIFIC CALCULATOR BUTTONS
// =================================

const scientificButtons = [
    { label: "sin", type: "function" },
    { label: "cos", type: "function" },
    { label: "tan", type: "function" },
    { label: "log", type: "function" },

    { label: "ln", type: "function" },
    { label: "√", type: "function" },
    { label: "x²", type: "function" },
    { label: "xʸ", type: "function" },

    { label: "(", type: "function" },
    { label: ")", type: "function" },
    { label: "π", type: "function" },
    { label: "n!", type: "function" },
    { label: "1/x", type: "function" },

    { label: "AC", type: "function" },
    { label: "DEL", type: "function" },
    { label: "%", type: "function" },
    { label: "÷", type: "operator" },

    { label: "7", type: "number" },
    { label: "8", type: "number" },
    { label: "9", type: "number" },
    { label: "×", type: "operator" },

    { label: "4", type: "number" },
    { label: "5", type: "number" },
    { label: "6", type: "number" },
    { label: "−", type: "operator" },

    { label: "1", type: "number" },
    { label: "2", type: "number" },
    { label: "3", type: "number" },
    { label: "+", type: "operator" },

    { label: "±", type: "function" },
    { label: "0", type: "number" },
    { label: ".", type: "number" },
    { label: "=", type: "equals" }
];

// Get the button grid
const buttonGrid = document.getElementById("button-grid");

// Display the buttons
function renderButtons(buttons) {
    buttonGrid.innerHTML = "";

    buttons.forEach(button => {
        const btn = document.createElement("button");

        btn.textContent = button.label;
        btn.classList.add("calc-btn");

        if (button.type !== "number") {
            btn.classList.add(button.type);
        }

        buttonGrid.appendChild(btn);
    });
}

// Load Standard mode
renderButtons(standardButtons);
// =================================
// MODE SWITCHING
// =================================

const standardModeButton = document.getElementById("standard-mode");
const scientificModeButton = document.getElementById("scientific-mode");

// Switch to Standard Mode
standardModeButton.addEventListener("click", () => {
    isScientificMode = false;

    renderButtons(standardButtons);

    standardModeButton.classList.add("active");
    scientificModeButton.classList.remove("active");
});

// Switch to Scientific Mode
scientificModeButton.addEventListener("click", () => {
    isScientificMode = true;

    renderButtons(scientificButtons);

    scientificModeButton.classList.add("active");
    standardModeButton.classList.remove("active");
});

// =================================
// 2. CALCULATOR DISPLAY
// =================================

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");

let currentInput = "0";
let expressionText = "";
let calculationHistory = [];
let pendingPowerBase = null;
let isScientificMode = false;

function updateDisplay() {
    expressionDisplay.textContent = expressionText;
    resultDisplay.textContent = currentInput;
}
// Display Calculation History
const historyList = document.getElementById("history-list");

function renderHistory() {
    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">No calculations yet</p>';
        return;
    }

    calculationHistory.forEach(item => {
        const historyItem = document.createElement("div");
        historyItem.classList.add("history-item");

        // Make history entries clickable
        historyItem.style.cursor = "pointer";

        historyItem.addEventListener("click", () => {
            currentInput = String(item.result);
            expressionText = item.expression + " =";

            updateDisplay();
            historyPopup.hidden = true;
        });

        const expression = document.createElement("p");
        expression.textContent = item.expression;

        const result = document.createElement("strong");
        result.textContent = item.result;

        historyItem.appendChild(expression);
        historyItem.appendChild(result);

        historyList.appendChild(historyItem);
    });
}

updateDisplay();
// =================================
// SCIENTIFIC EXPRESSION EVALUATOR
// =================================

function evaluateScientificExpression(expression) {

    let calculation = expression
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .replace(/π/g, "Math.PI")
        .replace(/√\(([^()]*)\)/g, "Math.sqrt($1)");

    // Convert trigonometric and logarithmic functions
    calculation = calculation.replace(
        /\b(sin|cos|tan|log|ln)\(([^()]*)\)/g,
        (match, func, value) => {

            const functions = {
                sin: `Math.sin((${value}) * Math.PI / 180)`,
                cos: `Math.cos((${value}) * Math.PI / 180)`,
                tan: `Math.tan((${value}) * Math.PI / 180)`,
                log: `Math.log10(${value})`,
                ln: `Math.log(${value})`
            };

            return functions[func];
        }
    );
    // Convert factorial
    calculation = calculation.replace(
        /(\d+)!/g,
        (match, number) => {
            const n = Number(number);

            if (!Number.isInteger(n) || n < 0 || n > 170) {
                throw new Error("Invalid factorial");
            }

            let answer = 1;

            for (let i = 2; i <= n; i++) {
                answer *= i;
            }

            return String(answer);
        }
    );
    // Convert reciprocal
    calculation = calculation.replace(
        /1\/\(([^()]*)\)/g,
        "(1/($1))"
    );
    // Convert powers
    calculation = calculation.replace(/\^/g, "**");

    // Allow only generated mathematical expressions
    if (!/^[0-9+\-*/().\sA-Za-z]+$/.test(calculation)) {
        throw new Error("Invalid expression");
    }

    const answer = Function(
        '"use strict"; return (' + calculation + ')'
    )();

    if (!Number.isFinite(answer)) {
        throw new Error("Invalid calculation");
    }

    return answer;
}

// =================================
// 3. NUMBER BUTTON INPUT
// =================================

buttonGrid.addEventListener("click", (event) => {
    const clickedButton = event.target.closest(".calc-btn");

    if (!clickedButton) return;

    const value = clickedButton.textContent;

    // NUMBER INPUT
    if (/^\d$/.test(value)) {
        if (currentInput === "0" || currentInput === "Error") {
            currentInput = value;
        } else {
            currentInput += value;
        }

        expressionText = currentInput;
        updateDisplay();
    }

    // DECIMAL INPUT
    else if (value === ".") {
        if (currentInput === "Error") {
            currentInput = "0";
        }

        const lastNumber = currentInput.split(/[+\−×÷]/).pop();

        if (!lastNumber.includes(".")) {
            currentInput += ".";
            expressionText = currentInput;
            updateDisplay();
        }
    }

    // CLEAR ALL
    else if (value === "AC") {
        currentInput = "0";
        expressionText = "";
        pendingPowerBase = null;

        updateDisplay();
    }

    // DELETE LAST CHARACTER
    else if (value === "DEL") {
        if (currentInput === "Error") {
            currentInput = "0";
        } else if (currentInput.length > 1) {
            currentInput = currentInput.slice(0, -1);
        } else {
            currentInput = "0";
        }

        expressionText = currentInput;
        updateDisplay();
    }

    // POSITIVE / NEGATIVE
    else if (value === "±") {
        if (currentInput !== "0" && currentInput !== "Error") {
            currentInput = currentInput.startsWith("-")
                ? currentInput.slice(1)
                : "-" + currentInput;

            expressionText = currentInput;
            updateDisplay();
        }
    }

    // PI
    else if (value === "π") {
        if (currentInput === "0" || currentInput === "Error") {
            currentInput = String(Math.PI);
        } else {
            currentInput += String(Math.PI);
        }

        expressionText = currentInput;
        updateDisplay();
    }

    // SCIENTIFIC FUNCTIONS
    else if (
        ["sin", "cos", "tan", "log", "ln"].includes(value)
    ) {
        const match = currentInput.match(/(\d+\.?\d*)$/);

        if (match) {
            const number = match[1];

            currentInput =
                currentInput.slice(0, -number.length) +
                `${value}(${number})`;

            expressionText = currentInput;
            pendingPowerBase = null;

            updateDisplay();
        }
    }

    // FACTORIAL
    else if (value === "n!") {
        const number = Number(currentInput);

        if (
            Number.isInteger(number) &&
            number >= 0 &&
            number <= 170
        ) {
            let answer = 1;

            for (let i = 2; i <= number; i++) {
                answer *= i;
            }

            currentInput = String(answer);
            expressionText = `${number}!`;
        } else {
            currentInput = "Error";
        }

        pendingPowerBase = null;
        updateDisplay();
    }

    // SQUARE
    else if (value === "x²") {
        const number = Number(currentInput);

        if (Number.isFinite(number)) {
            currentInput = String(number ** 2);
            expressionText = `sqr(${number})`;
            pendingPowerBase = null;
            updateDisplay();
        }
    }

    // SQUARE ROOT
    else if (value === "√") {
        const number = Number(currentInput);

        if (Number.isFinite(number) && number >= 0) {
            currentInput = String(Math.sqrt(number));
            expressionText = `√(${number})`;
            updateDisplay();
        } else {
            currentInput = "Error";
            pendingPowerBase = null;
            updateDisplay();
        }
    }

    // RECIPROCAL
    else if (value === "1/x") {
        const number = Number(currentInput);

        if (Number.isFinite(number) && number !== 0) {
            currentInput = String(1 / number);
            expressionText = `1/(${number})`;
            updateDisplay();
        } else {
            currentInput = "Error";
            pendingPowerBase = null;
            updateDisplay();
        }
    }

    // POWER
    else if (value === "xʸ") {
        const base = currentInput;

        if (base.trim() !== "") {
            pendingPowerBase = base;

            expressionText = `${base}^`;
            currentInput = "";

            updateDisplay();
        }
    }
    // OPENING BRACKET
    else if (value === "(") {
        if (currentInput === "0" || currentInput === "Error") {
            currentInput = "(";
        } else {
            currentInput += "(";
        }

        expressionText = currentInput;
        updateDisplay();
    }

    // CLOSING BRACKET
    else if (value === ")") {
        currentInput += ")";

        expressionText = currentInput;
        updateDisplay();
    }

    // OPERATORS
    else if (["+", "−", "×", "÷"].includes(value)) {
        if (["+", "−", "×", "÷"].includes(currentInput.slice(-1))) {
            currentInput = currentInput.slice(0, -1) + value;
        } else {
            currentInput += value;
        }

        expressionText = currentInput;
        updateDisplay();
    }

    // EQUALS

    else if (value === "=") {
        try {
            let answer;
            let calculationExpression;

            if (isScientificMode) {

                if (pendingPowerBase !== null) {
                    const exponent = currentInput;

                    calculationExpression =
                        `(${pendingPowerBase})^(${exponent})`;

                    answer = evaluateScientificExpression(
                        calculationExpression
                    );
                } else {
                    calculationExpression = currentInput;

                    answer = evaluateScientificExpression(
                        currentInput
                    );
                }

            } else {
                calculationExpression = currentInput;

                const calculation = currentInput
                    .replace(/×/g, "*")
                    .replace(/÷/g, "/")
                    .replace(/−/g, "-");

                answer = Function(
                    '"use strict"; return (' + calculation + ')'
                )();
            }

            if (!Number.isFinite(answer)) {
                throw new Error("Invalid calculation");
            }

            const formattedAnswer = Number(answer.toFixed(10));

            calculationHistory.unshift({
                expression: calculationExpression,
                result: formattedAnswer
            });

            if (calculationHistory.length > 20) {
                calculationHistory.pop();
            }

            renderHistory();

            expressionText = calculationExpression + " =";
            currentInput = String(formattedAnswer);

            pendingPowerBase = null;
            updateDisplay();

        } catch (error) {
            currentInput = "Error";
            pendingPowerBase = null;
            updateDisplay();
        }
    }


    // PERCENTAGE
    else if (value === "%") {
        const match = currentInput.match(/(\d+\.?\d*)$/);

        if (match) {
            const number = parseFloat(match[0]);
            const percentage = number / 100;

            currentInput =
                currentInput.slice(0, -match[0].length) +
                percentage;

            expressionText = currentInput;
            updateDisplay();
        }
    }
});

// =================================
// HISTORY POPUP CONTROLS
// =================================

const historyToggle = document.getElementById("history-toggle");
const historyPopup = document.getElementById("history-popup");
const closeHistory = document.getElementById("close-history");

// Open and close History
historyToggle.addEventListener("click", () => {
    historyPopup.hidden = !historyPopup.hidden;
});

// Close History using the × button
closeHistory.addEventListener("click", () => {
    historyPopup.hidden = true;
});
// Clear Calculation History
const clearHistory = document.getElementById("clear-history");

clearHistory.addEventListener("click", () => {
    calculationHistory = [];
    renderHistory();
});
// Close History when clicking outside
document.addEventListener("click", (event) => {
    if (
        !historyPopup.hidden &&
        !historyPopup.contains(event.target) &&
        !historyToggle.contains(event.target)
    ) {
        historyPopup.hidden = true;
    }
});
// =================================
// KEYBOARD SUPPORT
// =================================

document.addEventListener("keydown", (event) => {
    const key = event.key;

    let buttonValue = key;

    if (key === "Enter" || key === "=") buttonValue = "=";
    else if (key === "Backspace") buttonValue = "DEL";
    else if (key === "Escape") buttonValue = "AC";
    else if (key === "*") buttonValue = "×";
    else if (key === "/") buttonValue = "÷";
    else if (key === "-") buttonValue = "−";

    const button = [...buttonGrid.querySelectorAll(".calc-btn")]
        .find(btn => btn.textContent === buttonValue);

    if (button) {
        event.preventDefault();
        button.click();
    }
});
// =================================
// COPY RESULT
// =================================

const copyResultButton = document.getElementById("copy-result");

const originalCopyIcon = copyResultButton.innerHTML;

copyResultButton.addEventListener("click", async () => {
    if (currentInput === "Error") return;

    try {
        await navigator.clipboard.writeText(currentInput);

        // Show checkmark
        copyResultButton.innerHTML = "✓";
        copyResultButton.title = "Copied!";
        copyResultButton.classList.add("copied");

        // Restore copy icon after 1 second
        setTimeout(() => {
            copyResultButton.innerHTML = originalCopyIcon;
            copyResultButton.title = "Copy result";
            copyResultButton.classList.remove("copied");
        }, 1000);

    } catch (error) {
        console.error("Unable to copy result:", error);
    }
});
// =================================
// THEME TOGGLE
// =================================

const themeToggle = document.getElementById("theme-toggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    if (document.body.classList.contains("light-theme")) {
        themeToggle.textContent = "☾";
        themeToggle.title = "Switch to Dark Mode";
    } else {
        themeToggle.textContent = "☀";
        themeToggle.title = "Switch to Light Mode";
    }
});