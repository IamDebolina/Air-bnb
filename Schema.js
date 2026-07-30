const Joi = require('joi');

const reviewSchema = Joi.object({
review: Joi.object({
    rating:Joi.number().required(),
    comment:Joi.string().required(),
}).required(),
});
module.exports = { reviewSchema };