import User from '../models/User.js';

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-__v');
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
};

export const updateCategories = async (req, res) => {
  try {
    const { categories } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { selectedCategories: categories },
      { new: true }
    ).select('-__v');

    res.json({ message: 'Categories updated successfully', user });
  } catch (error) {
    console.error('Update categories error:', error);
    res.status(500).json({ message: 'Failed to update categories' });
  }
};

export const uploadEmailList = async (req, res) => {
  try {
    const { name, emails } = req.body;

    const user = await User.findById(req.userId);
    user.emailLists.push({ name, emails });
    await user.save();

    res.json({ 
      message: 'Email list uploaded successfully',
      emailList: user.emailLists[user.emailLists.length - 1]
    });
  } catch (error) {
    console.error('Upload email list error:', error);
    res.status(500).json({ message: 'Failed to upload email list' });
  }
};

export const getEmailLists = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json(user.emailLists || []);
  } catch (error) {
    console.error('Get email lists error:', error);
    res.status(500).json({ message: 'Failed to fetch email lists' });
  }
};
