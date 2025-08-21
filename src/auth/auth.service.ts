import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { UserDocument } from 'src/users/schemas/user.schema';
import {
  AuthResponse,
  JwtPayload,
  UserResponse,
} from './interfaces/auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signup(signupDto: SignupDto): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(signupDto.email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Create new user
    const user = await this.usersService.create(signupDto);

    // Generate JWT token
    const payload: JwtPayload = {
      email: user.email,
      sub: user._id!.toString(),
    };
    const token = this.jwtService.sign(payload);

    // Return user data (without password) and token
    return {
      user: this.formatUserResponse(user),
      token,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    // Find user by email
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Validate password
    const isPasswordValid = await this.usersService.validatePassword(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const payload: JwtPayload = {
      email: user.email,
      sub: user._id!.toString(),
    };
    const token = this.jwtService.sign(payload);

    // Return user data (without password) and token
    return {
      user: this.formatUserResponse(user),
      token,
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (
      user &&
      (await this.usersService.validatePassword(password, user.password))
    ) {
      return this.formatUserResponse(user);
    }
    return null;
  }

  // Helper method to format user response (removes password)
  private formatUserResponse(user: UserDocument): UserResponse {
    return {
      _id: user._id!.toString(), // ← Convert ObjectId to string
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
}
