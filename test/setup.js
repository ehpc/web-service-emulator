'use strict';

global.req = path => require(`${__dirname}/../${path}`);
const chai = require('chai');
chai.should();

const send = (method, uri, body, headers, json) => {
	const options = {
		method: method,
		headers: json ? Object.assign({
			'accept': 'application/json',
			'content-type': 'application/json'
		}, headers) : headers,
		body: Buffer.from(json ? JSON.stringify(body) : body)
	};
	return global.fetch(uri, options).then(response => response.text()).then(text => {
		if (json) {
			try {
				return JSON.parse(text);
			}
			catch (error) {
				return text;
			}
		}
		return text;
	});
};

/**
 * Функция для тестирования POST-запросов
 * @param {string} uri Входящий URI
 * @param {string} [body] Тело запроса
 * @param {object} [headers] Хедеры запроса
 * @param {boolean} [json] Принимать и отправлять JSON
 * @returns {Promise}
 */
global.testPost = (uri, body = '', headers = {}, json = false) =>
	send('POST', uri, body, headers, json);

/**
 * Функция для тестирования PUT-запросов
 * @param {string} uri Входящий URI
 * @param {string} [body] Тело запроса
 * @param {object} [headers] Хедеры запроса
 * @param {boolean} [json] Отправлять JSON
 * @returns {Promise}
 */
global.testPut = (uri, body = '', headers = {}, json = false) =>
	send('PUT', uri, body, headers, json);

/**
 * Функция для тестирования GET-запросов
 * @param {string} uri Входящий URI
 * @param {boolean} [json] Принимать JSON
 * @returns {Promise}
 */
global.testGet = (uri, json = false) =>
	global.fetch(uri).then(response => response.text()).then(body => json ? JSON.parse(body) : body);
