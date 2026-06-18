import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';

@Injectable()
export class ApiKeyGuard extends AuthGuard('api-key') {}

@Injectable()
export class DualAuthGuard extends AuthGuard(['jwt', 'api-key']) {}
