import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { User } from './auth.entity/user.entity';
import { RegisterInput } from './dto/register.input/register.input';
import { LoginInput } from './dto/login.input/login.input';
import { VerifyCodeInput } from './dto/verify-code.input/verify-code.input';
import { ForgotPasswordInput } from './dto/forgot-password.input/forgot-password.input';

@Resolver(() => User)
export class AuthResolver {
    constructor(private readonly authService: AuthService) { }

    @Mutation(() => User)
    register(@Args('input') input: RegisterInput) {
        return this.authService.register(input);
    }

    @Mutation(() => User)
    login(@Args('input') input: LoginInput) {
        return this.authService.login(input);
    }

    @Mutation(() => User)
    verify_code(@Args('input') input: VerifyCodeInput) {
        return this.authService.verifyCode(input.email, input.code);
    }

    @Mutation(() => String)
    forgot_password(@Args('input') input: ForgotPasswordInput) {
        return this.authService.forgotPassword(input.email).then(res => res.message);
    }
}
