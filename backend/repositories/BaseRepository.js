class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  findAll(options = {}) {
    return this.model.findAll(options);
  }

  findById(id, options = {}) {
    return this.model.findByPk(id, options);
  }

  create(data, options = {}) {
    return this.model.create(data, options);
  }

  update(id, data, options = {}) {
    return this.model.update(data, {
      where: { id },
      returning: true,
      ...options
    });
  }

  delete(id, options = {}) {
    return this.model.destroy({
      where: { id },
      ...options
    });
  }
}

module.exports = BaseRepository;
