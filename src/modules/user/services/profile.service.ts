import { User } from "../models/User";
import { ErrorHandler } from "../../../utils/errors/ErrorHandler";

class ProfileService {
  async getProfile(userId: string) {
    const user = await User.findByPk(userId, {
      attributes: [
        "id",
        "email",
        "firstName",
        "lastName",
        "role",
        "isVerified",
        "createdAt",
      ],
    });

    if (!user) {
      throw ErrorHandler.notFound("User not found");
    }

    return {
      message: "Profile retrieved successfully",
      data: user,
    };
  }

  async updateProfile(userId: string, data: any) {
    const user = await User.findByPk(userId);

    if (!user) {
      throw ErrorHandler.notFound("User not found");
    }

    await user.update({
      firstName: data.firstName ?? user.firstName,
      lastName: data.lastName ?? user.lastName,
    });

    return {
      message: "Profile updated successfully",
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isVerified: user.isVerified,
      },
    };
  }
}

export default new ProfileService();
