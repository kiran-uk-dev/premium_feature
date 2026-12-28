const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user'); 

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        const userEmail = email.trim().toLowerCase();

      
        const existingUser = await User.findOne({
            where: { email: userEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

       
        await User.create({
            name: name.trim(),
            email: userEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            message: 'Signup successful!'
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Something went wrong'
        });
    }
};

function generateAccessToken(id, name, isPremiumUser) {
    return jwt.sign({ userId: id, name: name, isPremiumUser }, 'secret key');
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

       
        const user = await User.findOne({
            where: { email: email.trim().toLowerCase() }
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        return res.status(200).json({
            message: 'Login successful',
            token: generateAccessToken(user.id, user.name, user.isPremiumUser)
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'Server error'
        });
    }
};

module.exports = { login, signup };
