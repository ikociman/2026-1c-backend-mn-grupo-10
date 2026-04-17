//TODO charlar con el grupo esto lo hizo copilot pero esta copado buen mensaje de error
const formatZodErrors = (issues) => {
    const errorCodeMessages = {
        invalid_type: (issue) => `Expected ${issue.expected}, but received ${issue.received}`,
        invalid_literal: () => "Invalid value",
        custom: (issue) => issue.message,
        invalid_enum: (issue) => `Must be one of: ${issue.options?.join(", ") || "valid options"}`,
        unrecognized_keys: (issue) => `Unexpected field(s): ${issue.keys?.join(", ") || "unknown"}`,
        invalid_union: () => "Invalid value for this field",
        invalid_intersection: () => "Conflicting values",
        too_small: (issue) => `Must contain at least ${issue.minimum} ${issue.type}(s)`,
        too_big: (issue) => `Must contain at most ${issue.maximum} ${issue.type}(s)`,
        invalid_date: () => "Invalid date format",
        invalid_string: (issue) => {
            if (issue.validation === "email") return "Invalid email format";
            if (issue.validation === "url") return "Invalid URL format";
            if (issue.validation === "uuid") return "Invalid UUID format";
            if (issue.validation === "cuid") return "Invalid CUID format";
            if (issue.validation === "regex") return "Invalid format";
            if (issue.validation === "time") return "Invalid time format (expected HH:mm:ss)";
            if (issue.validation === "datetime") return "Invalid datetime format";
            return "Invalid string format";
        },
        invalid_number: (issue) => {
            if (issue.validation === "int") return "Must be an integer";
            if (issue.validation === "finite") return "Must be a finite number";
            return "Invalid number";
        }
    };

    return issues.map(issue => {
        const field = issue.path.join(".") || "root";
        const getErrorMessage = errorCodeMessages[issue.code];
        const message = getErrorMessage ? getErrorMessage(issue) : issue.message;

        return {
            field,
            message,
            code: issue.code
        };
    });
};

module.exports = formatZodErrors;

