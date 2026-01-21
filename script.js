let isSending = false;

/* Forms handlers */

function onSettingsFormSubmit(event) {
    event.preventDefault();

    const action = event.submitter.getAttribute('formaction');
    const idInstance = validateAndGetInput('idInstance');
    const apiTokenInstance = validateAndGetInput('apiTokenInstance');
    clearInputError();

    let request;

    switch (action) {
        case '/getSettings':
            request = getSettings(idInstance, apiTokenInstance);
            break;
        case '/getStateInstance':
            request = getStateInstance(idInstance, apiTokenInstance)
            break;
        default:
            throw new Error('Unknown action: ' + action);
    }

    request
        .then(outputResponse)
        .catch(errorHandler);
}

function onSendMessageFormSubmit(event) {
    event.preventDefault();

    const idInstance = validateAndGetInput('idInstance');
    const apiTokenInstance = validateAndGetInput('apiTokenInstance');
    const phoneNumber = validateAndGetInput('chatId');
    const messageText = document.getElementById('messageText').value;
    clearInputError();

    sendMessage(idInstance, apiTokenInstance, phoneNumber, messageText)
        .then(outputResponse)
        .catch(errorHandler);
}

function onSendFileFormSubmit(event) {
    event.preventDefault();

    const idInstance = validateAndGetInput('idInstance');
    const apiTokenInstance = validateAndGetInput('apiTokenInstance');
    const phoneNumber = validateAndGetInput('fileChatId');
    const fileUrl = validateAndGetInput('fileUrl');
    clearInputError();

    const fileName = fileUrl.split('/').pop();

    sendFileByUrl(idInstance, apiTokenInstance, phoneNumber, fileUrl, fileName)
        .then(outputResponse)
        .catch(errorHandler);
}



/* Utils */

async function outputResponse(response) {
    try {
        if (!response.ok) {
            toggleError(true);
            writeToOutput('HTTP Error: ' + response.status + ' ' + response.statusText);
        } else {
            toggleError(false);
        }

        if (response.headers.get('Content-Length') !== '0') {
            const data = await response.json();
            writeToOutput(JSON.stringify(data, null, 2));
        }
    } catch (e) {
        errorHandler(e);
    }
}

function errorHandler(error) {
    writeToOutput('Error: ' + error.message);
    toggleError(true);
}

function writeToOutput(message) {
    const fileResponseOutput = document.getElementById('responseOutput');
    fileResponseOutput.textContent = message;
}

function toggleError(isError) {
    const fileResponseOutput = document.getElementById('responseOutput');
    if (isError) {
        fileResponseOutput.classList.add('error');
    } else {
        fileResponseOutput.classList.remove('error');
    }
}

function showInputError(errorMessage) {
    document.getElementById('errors').textContent = errorMessage;
}

function makeApiRequest(url, method = 'GET', payload = null) {
    if (isSending) {
        return Promise.reject(new Error('Another request is in progress. Please wait.'));
    }
    isSending = true;

    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        }
    };
    if (payload) {
        options.body = JSON.stringify(payload);
    }

    return fetch(url, options).then(response => {
        return response;
    }).finally(() => {
        isSending = false;
    });
}


/* Input Validation */

const config = {
    chatId: {
        regex: /^\d{11,15}$/,
        errorMessage: 'Phone number must be 11 to 15 digits long and contain only numbers.'
    },
    fileChatId: {
        regex: /^\d{11,15}$/,
        errorMessage: 'Phone number must be 11 to 15 digits long and contain only numbers.'
    },
    fileUrl: {
        regex: /^(https?:\/\/[^\s$.?#].[^\s]*)$/i,
        errorMessage: 'File URL must be a valid URL starting with http:// or https://'
    },
    idInstance: {
        regex: /^\d+$/,
        errorMessage: 'ID Instance must contain only digits.'
    },
    apiTokenInstance: {
        regex: /^[a-zA-Z0-9]+$/,
        errorMessage: 'API Token Instance must contain only alphanumeric characters.'
    },
};

function validateAndGetInput(inputId) {
    const inputElement = document.getElementById(inputId);
    const value = inputElement.value;

    if (config.hasOwnProperty(inputId)) {
        const { regex, errorMessage } = config[inputId];

        if (!regex.test(value)) {
            showInputError(errorMessage);
            throw new Error(`Invalid input for ${inputId}: ${errorMessage}`);
        }
    }

    return value;
}

function clearInputError() {
    document.getElementById('errors').textContent = '';
}



/* GREEN API */
const baseAPIUrl = 'https://1103.api.green-api.com';

function getSettings(idInstance, apiTokenInstance) {
    return makeApiRequest(`${baseAPIUrl}/waInstance${idInstance}/getSettings/${apiTokenInstance}`);

}

function getStateInstance(idInstance, apiTokenInstance) {
    return makeApiRequest(`${baseAPIUrl}/waInstance${idInstance}/getStateInstance/${apiTokenInstance}`);
}

function sendMessage(idInstance, apiTokenInstance, phoneNumber, messageText) {
    const payload = {
        chatId: `${phoneNumber}@c.us`,
        message: messageText
    };

    return makeApiRequest(`${baseAPIUrl}/waInstance${idInstance}/sendMessage/${apiTokenInstance}`, 'POST', payload);
}

function sendFileByUrl(idInstance, apiTokenInstance, phoneNumber, fileUrl, fileName) {
    const payload = {
        chatId: `${phoneNumber}@c.us`,
        urlFile: fileUrl,
        fileName: fileName
    };

    return makeApiRequest(`${baseAPIUrl}/waInstance${idInstance}/sendFileByUrl/${apiTokenInstance}`, 'POST', payload);
}



/* Form Event Listeners */

document.getElementById('initSettingsForm').addEventListener('submit', onSettingsFormSubmit);
document.getElementById('sendMessageForm').addEventListener('submit', onSendMessageFormSubmit);
document.getElementById('sendFileForm').addEventListener('submit', onSendFileFormSubmit);