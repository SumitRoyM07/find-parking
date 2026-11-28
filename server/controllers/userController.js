// GET /api/user
export const getUserData = async (req, res) => {
    try {
        const { role, recentSearchedCities } = req.user;
        res.json({ success: true, role, recentSearchedCities });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// Store user's recent searched cities (max 3, no duplicates)
export const storeRecentSearchedCities = async (req, res) => {
    try {
        const { recentSearchedCity } = req.body;
        const user = req.user;

        user.recentSearchedCities = user.recentSearchedCities.filter(
            (c) => c !== recentSearchedCity
        );
        if (user.recentSearchedCities.length >= 3) user.recentSearchedCities.shift();
        user.recentSearchedCities.push(recentSearchedCity);

        await user.save();
        res.json({ success: true, message: "City added" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};