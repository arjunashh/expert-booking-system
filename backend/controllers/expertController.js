const Expert = require('../models/Expert');

exports.getExperts = async (req, res) => {
  try {
    const { category, page = 1, limit = 10, search = '' } = req.query;
    const query = {};

    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const pageNumber = parseInt(page);
    const pageSize = parseInt(limit);

    const experts = await Expert.find(query)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    const total = await Expert.countDocuments(query);

    res.json({
      experts,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      total
    });
  } catch (error) {
    res.status(500).json({ error: 'Server Error' });
  }
};

exports.getExpertById = async (req, res) => {
  try {
    const expert = await Expert.findById(req.params.id);
    if (!expert) return res.status(404).json({ error: 'Expert not found' });
    res.json(expert);
  } catch (error) {
    res.status(500).json({ error: 'Server Error' });
  }
};
