const pool = require("../config/db");

module.exports = {
  getAll: async (req, res, next) => {
    try {
      const query =
        "SELECT id, title, description, createdAt, updatedAt FROM notes ORDER BY id DESC";
      const [rows] = await pool.execute(query);
      return res.status(200).json(rows);
    } catch (error) {
      next(error);
    }
  },
  getById: async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const query =
        "SELECT title, description, createdAt, updatedAt FROM notes WHERE id = ?";
      const [rows] = await pool.execute(query, [id]);
      if (rows.length === 0) {
        return res.status(200).json({ message: "Data Tidak Ditemukan !" });
      }
      return res.status(200).json(rows[0]);
    } catch (error) {
      next(error);
    }
  },
  create: async (req, res, next) => {
    try {
      const { title, description } = req.body;
      const query = "INSERT INTO notes(title, description) VALUES (?,?)";
      const [rows] = await pool.execute(query, [title, description]);
      return res.status(201).json({
        message: "Berhasil Menambahkan data !",
        data: { title, description },
      });
    } catch (error) {
      next(error);
    }
  },
  update: async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const { title, description } = req.body;
      const query = "UPDATE notes SET title= ?, description= ? WHERE id = ?";
      const [rows] = await pool.execute(query, [title, description, id]);
      if (rows.length === 0) {
        return res.status(404).json({ message: "Data Tidak Ditemukan !" });
      }
      return res.status(200).json({
        message: "Data Telah di Update !",
        data: { title, description },
      });
    } catch (error) {
      next(error);
    }
  },
  remove: async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      const query = "DELETE FROM notes WHERE id = ?";
      const [result] = await pool.execute(query, [id]);
      if (result.affectedRows) {
        return res.status(404).json({ message: "data tidak ditemukan" });
      }
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  },
};
